// Kolekcje spec: id katalogu (adres .../<id>/), nazwa i spis gier
import * as mumin from './mumin/spis.js'; import * as allin from './allin/spis.js';
export const KOLEKCJE = [{ id: 'mumin', ...mumin }, { id: 'allin', ...allin }];
