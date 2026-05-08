using { my.training as db } from '../db/orders';

service OrderService {

  entity Orders as projection on db.Orders;

}