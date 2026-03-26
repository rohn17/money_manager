export class Transaction {
  constructor(id, amount, date, type, category, desc) {
    this.id = id;
    this.amount = amount;
    this.date = date;
    this.type = type;
    this.category = category;
    this.desc = desc;
  }
}