using {NorthWind as my} from './external/NorthWind';

service NorthWindService {
    entity Products as projection on my.Products;
}