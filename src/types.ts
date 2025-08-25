export type InventoryItem = {
    id?: string;
    itemName: string;
    category?: string;
    quantity: number; // current quantity in stock
    daysLast: number; // how many days the item typically lasts
    lastBought?: Date | null; // when last purchased
    nextPurchase: Date; // computed: lastBought + daysLast, or today if lastBought null
  };