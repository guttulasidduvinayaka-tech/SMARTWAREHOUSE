import { Product, Order, OrderItem, SimilarProduct, PriorityBreakdown, OrderPriority, PackageType } from '../types';

export class DecisionEngine {
  /**
   * Calculates the intelligent priority score (0-100) and rationale for an order
   */
  static calculatePriority(order: Partial<Order>, items: OrderItem[], products: Product[]): PriorityBreakdown {
    let score = 0;
    
    // 1. Customer Tier Factor (Max 35)
    let tierScore = 15;
    let tierDesc = 'Standard B2B tier customer (base priority)';
    if (order.customerTier === 'Enterprise VIP') {
      tierScore = 35;
      tierDesc = 'Enterprise VIP SLA agreement (Guaranteed 4-hr fulfillment)';
    } else if (order.customerTier === 'Priority Plus') {
      tierScore = 25;
      tierDesc = 'Priority Plus tier member with expedited handling';
    } else if (order.customerTier === 'Retail') {
      tierScore = 10;
      tierDesc = 'Retail standard consumer order';
    }
    score += tierScore;

    // 2. Delivery Deadline Factor (Max 30)
    let deadlineScore = 10;
    let deadlineDesc = 'Standard delivery window (>24 hours)';
    if (order.deliveryDeadline) {
      const hoursUntilDeadline = (new Date(order.deliveryDeadline).getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntilDeadline <= 4) {
        deadlineScore = 30;
        deadlineDesc = `Urgent: Deadline in ${Math.max(1, Math.round(hoursUntilDeadline))} hours (SLA critical)`;
      } else if (hoursUntilDeadline <= 12) {
        deadlineScore = 22;
        deadlineDesc = `High urgency: Same-day delivery cutoff in ${Math.round(hoursUntilDeadline)} hours`;
      } else if (hoursUntilDeadline <= 24) {
        deadlineScore = 15;
        deadlineDesc = `Next-day morning dispatch window`;
      }
    }
    score += deadlineScore;

    // 3. Stock Availability & Shortage Impact (Max 20)
    let stockScore = 15;
    let stockDesc = 'All requested items fully in stock';
    let hasShortage = false;
    let totalItems = 0;
    let availableCount = 0;

    items.forEach((item) => {
      totalItems += item.quantityRequested;
      const product = products.find((p) => p.id === item.productId);
      const usable = product ? Math.max(0, product.availableStock) : 0;
      if (usable < item.quantityRequested) {
        hasShortage = true;
      }
      availableCount += Math.min(usable, item.quantityRequested);
    });

    if (hasShortage) {
      if (availableCount === 0) {
        stockScore = 5;
        stockDesc = 'Zero stock available - Needs substitute or backorder routing';
      } else {
        stockScore = 20; // High attention needed to resolve partial shortage
        stockDesc = `Stock shortage detected (${availableCount}/${totalItems} units usable) - Requires AI allocation decision`;
      }
    }
    score += stockScore;

    // 4. Order Age / Waiting Factor (Max 15)
    let ageScore = 10;
    let ageDesc = 'Recently received order';
    if (order.createdAt) {
      const hoursOld = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60 * 60);
      if (hoursOld > 3) {
        ageScore = 15;
        ageDesc = `Waiting in queue for ${Math.round(hoursOld)}h - priority escalated`;
      } else if (hoursOld > 1) {
        ageScore = 12;
        ageDesc = 'Order age > 1 hour';
      }
    }
    score += ageScore;

    // Cap score at 100
    const finalScore = Math.min(100, Math.max(10, score));

    let level: OrderPriority = 'MEDIUM';
    let recommendation = 'Process in standard queue';

    if (finalScore >= 85) {
      level = 'CRITICAL';
      recommendation = 'Process immediately with highest priority pick wave';
    } else if (finalScore >= 70) {
      level = 'HIGH';
      recommendation = 'Queue for next immediate picking batch';
    } else if (finalScore >= 50) {
      level = 'MEDIUM';
      recommendation = 'Process during current shift standard cycle';
    } else {
      level = 'LOW';
      recommendation = 'Batch with consolidate low-urgency wave';
    }

    return {
      score: finalScore,
      level,
      factors: {
        customerTier: { score: tierScore, description: tierDesc },
        deliveryDeadline: { score: deadlineScore, description: deadlineDesc },
        stockAvailability: { score: stockScore, description: stockDesc },
        orderAge: { score: ageScore, description: ageDesc },
        customerUrgency: { score: tierScore > 20 ? 15 : 5, description: tierScore > 20 ? 'High urgency customer tier' : 'Standard urgency' },
        workloadImpact: { score: 10, description: `${totalItems} total units in manifest` }
      },
      recommendation
    };
  }

  /**
   * Finds intelligent substitutes with similarity percentages, price match %, and composite scores
   */
  static findSimilarProducts(requestedProduct: Product, allProducts: Product[]): SimilarProduct[] {
    const candidates = allProducts.filter((p) => p.id !== requestedProduct.id);
    const results: SimilarProduct[] = [];

    candidates.forEach((candidate) => {
      let similarityScore = 0;
      let reasons: string[] = [];

      // Category match
      if (candidate.category === requestedProduct.category) {
        similarityScore += 45;
        reasons.push('Same product category');
      }

      // Explicit similar mapping in DB
      if (requestedProduct.similarProductIds?.includes(candidate.id)) {
        similarityScore += 35;
        reasons.push('Verified manufacturer direct alternative');
      }

      // Name keyword overlap
      const reqWords = requestedProduct.name.toLowerCase().split(/\s+/);
      const candWords = candidate.name.toLowerCase().split(/\s+/);
      const commonWords = reqWords.filter((w) => w.length > 3 && candWords.includes(w));
      if (commonWords.length > 0) {
        similarityScore += Math.min(20, commonWords.length * 7);
        reasons.push(`Matching specs (${commonWords.join(', ')})`);
      }

      // Price match percentage
      const priceDiff = Math.abs(requestedProduct.price - candidate.price);
      const priceMatchPercent = Math.max(0, Math.round(100 - (priceDiff / requestedProduct.price) * 100));

      if (priceMatchPercent >= 80) {
        similarityScore += 10;
      }

      // Normalise similarity between 40 and 98
      const finalSimilarity = Math.min(98, Math.max(30, similarityScore));

      // Composite recommendation score (considers similarity, stock availability, price match)
      const stockFactor = candidate.availableStock > 0 ? (candidate.availableStock >= 10 ? 25 : 15) : 0;
      const recScore = Math.min(100, Math.round((finalSimilarity * 0.5) + (priceMatchPercent * 0.25) + stockFactor));

      if (finalSimilarity >= 60 && candidate.availableStock > 0) {
        results.push({
          productId: candidate.id,
          name: candidate.name,
          sku: candidate.sku,
          similarity: finalSimilarity,
          stock: candidate.availableStock,
          priceMatch: priceMatchPercent,
          recommendationScore: recScore,
          reason: reasons.join(' • ') || 'Comparable specifications and compatibility'
        });
      }
    });

    // Sort by recommendation score descending
    return results.sort((a, b) => b.recommendationScore - a.recommendationScore);
  }

  /**
   * Generates the structured 3-part operational recommendation
   * (WHAT happened, WHY it happened, WHAT to do next)
   */
  static generateShortageRecommendation(
    order: Order,
    item: OrderItem,
    product: Product,
    substitutes: SimilarProduct[]
  ) {
    const requested = item.quantityRequested;
    const available = product.availableStock;
    const shortage = Math.max(0, requested - available);
    const bestSubstitute = substitutes[0];

    const whatHappened = `Stock shortage detected. Order ${order.orderNumber} requires ${requested} units of ${product.name}, but only ${available} usable units are available in ${product.location} (Shortage: ${shortage} units).`;
    
    let whyHappened = `Recent order velocity (${product.avgDailyDemand} units/day) depleted inventory before scheduled restock.`;
    if (product.damagedStock > 0) {
      whyHappened += ` In addition, ${product.damagedStock} unit(s) were flagged as damaged in bin.`;
    }

    let nextStepRecommendation = '';
    if (available > 0 && bestSubstitute) {
      nextStepRecommendation = `Allocate ${available} available units immediately to protect order SLA, and substitute the remaining ${shortage} unit(s) with ${bestSubstitute.name} (${bestSubstitute.similarity}% similarity, ${bestSubstitute.stock} in stock).`;
    } else if (available > 0 && !bestSubstitute) {
      nextStepRecommendation = `Partially allocate ${available} units to ship now, and place the remaining ${shortage} units on backorder with expedited supplier notification.`;
    } else if (available === 0 && bestSubstitute) {
      nextStepRecommendation = `Fulfill all ${requested} units using recommended substitute ${bestSubstitute.name} (${bestSubstitute.similarity}% similarity).`;
    } else {
      nextStepRecommendation = `Create an urgent PO for ${product.recommendedReorderQty || 30} units and notify customer of estimated delivery date.`;
    }

    return {
      whatHappened,
      whyHappened,
      nextStepRecommendation,
      shortage,
      available,
      requested,
      bestSubstitute
    };
  }

  /**
   * Evaluates optimal package type based on total quantity and items
   */
  static recommendPackaging(items: OrderItem[]): { packageType: PackageType; estimatedWeightKg: number } {
    let totalQty = 0;
    items.forEach((i) => (totalQty += i.quantityRequested));

    if (totalQty > 20) {
      return { packageType: 'Pallet / Crate', estimatedWeightKg: Math.round(totalQty * 2.2 * 10) / 10 };
    }
    if (totalQty > 8) {
      return { packageType: 'Heavy Duty Box', estimatedWeightKg: Math.round(totalQty * 1.4 * 10) / 10 };
    }
    if (totalQty > 3) {
      return { packageType: 'Medium Box', estimatedWeightKg: Math.round(totalQty * 0.9 * 10) / 10 };
    }
    if (totalQty === 1 && items[0]?.productName.toLowerCase().includes('vest')) {
      return { packageType: 'Poly Mailer', estimatedWeightKg: 0.4 };
    }
    return { packageType: 'Small Box', estimatedWeightKg: Math.round(totalQty * 0.6 * 10) / 10 };
  }
}
