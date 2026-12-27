// Made-up sample data so the screens can be designed before the API exists.
// Later each list here is replaced by a call to the Express API.

export const shop = {
  name: 'Kathmandu Threads',
  owner: 'Samjhana Shrestha',
  staff: [
    { name: 'Samjhana Shrestha', role: 'Owner', access: 'Everything' },
    { name: 'Bikash Lama', role: 'Staff', access: 'Orders and deliveries' },
  ],
  today: 'Thursday 22 October 2026',
};

export const SIZES = ['S', 'M', 'L', 'XL'];
export const LOW = 2; // a size with this many or fewer is "running low"

export const products = [
  { id: 1, name: 'Kurta set', colour: 'Maroon', price: 3200, cost: 1900, stock: { S: 2, M: 5, L: 1, XL: 0 } },
  { id: 2, name: 'Hoodie', colour: 'Black', price: 2400, cost: 1350, stock: { S: 4, M: 8, L: 2, XL: 3 } },
  { id: 3, name: 'Denim jacket', colour: 'Blue', price: 3000, cost: 1800, stock: { S: 1, M: 3, L: 4, XL: 2 } },
  { id: 4, name: 'Cotton kurtha', colour: 'White', price: 1650, cost: 900, stock: { S: 6, M: 9, L: 7, XL: 2 } },
  { id: 5, name: 'Fleece jacket', colour: 'Grey', price: 2800, cost: 1650, stock: { S: 3, M: 0, L: 5, XL: 1 } },
  { id: 6, name: 'Graphic tee', colour: 'Cream', price: 1650, cost: 800, stock: { S: 10, M: 12, L: 8, XL: 4 } },
  { id: 7, name: 'Cargo pants', colour: 'Olive', price: 2600, cost: 1500, stock: { S: 2, M: 6, L: 3, XL: 1 } },
];

export const ORDER_STATES = ['To approve', 'Needs detail', 'Packing', 'Out for delivery', 'Delivered', 'Returned'];

export const orders = [
  { id: 1052, customer: 'Sita Gurung', channel: 'Messenger', time: '10:42', items: 'Hoodie, Black, L ×1', place: 'Chabahil', payment: 'eSewa', total: 2400, state: 'To approve',
    message: 'bro yo kalo hoodie L size euta, Chabahil ma deliver garnu. esewa ma pay garchu' },
  { id: 1051, customer: 'Anish Karki', channel: 'Messenger', time: '10:15', items: 'Cargo pants, Olive, M ×1', place: 'Baneshwor', payment: 'COD', total: 2600, state: 'To approve',
    message: 'olive cargo M size chahiyo, Baneshwor. cash on delivery hunchha?' },
  { id: 1050, customer: 'Puja Thapa', channel: 'Messenger', time: '09:58', items: 'Kurta set, Maroon, M ×1', place: 'Lalitpur', payment: 'Khalti', total: 3200, state: 'To approve',
    message: 'maroon kurta set M ma pathaidinu na, Lalitpur Jhamsikhel. khalti garchu' },
  { id: 1049, customer: 'Rohan Shah', channel: 'Pasted chat', time: '09:31', items: 'Graphic tee, Cream, L ×2', place: 'Koteshwor', payment: 'COD', total: 3300, state: 'To approve',
    message: 'cream tee L duita, Koteshwor. COD' },
  { id: 1048, customer: 'Nisha Rai', channel: 'Messenger', time: '09:12', items: 'Denim jacket, Blue, ? ×1', place: 'Bhaktapur', payment: 'COD', total: 3000, state: 'Needs detail',
    message: 'denim jacket ekdam ramro cha, Bhaktapur samma pathaunu milcha?', missing: 'size' },
  { id: 1047, customer: 'Kiran Magar', channel: 'Pasted chat', time: '08:47', items: 'Fleece jacket, Grey, L ×1', place: '?', payment: 'eSewa', total: 2800, state: 'Needs detail',
    message: 'grey fleece L wala, esewa ma pay garchu', missing: 'place' },
  { id: 1046, customer: 'Asmita KC', channel: 'Messenger', time: 'Yesterday', items: 'Cotton kurtha, White, S ×1', place: 'Kalanki', payment: 'COD', total: 1650, state: 'Packing' },
  { id: 1045, customer: 'Bibek Adhikari', channel: 'Messenger', time: 'Yesterday', items: 'Hoodie, Black, M ×1', place: 'Thamel', payment: 'eSewa', total: 2400, state: 'Out for delivery' },
  { id: 1044, customer: 'Sita Gurung', channel: 'Messenger', time: 'Yesterday', items: 'Graphic tee, Cream, M ×1', place: 'Chabahil', payment: 'COD', total: 1650, state: 'Out for delivery' },
  { id: 1043, customer: 'Manisha Tamang', channel: 'Messenger', time: '20 Oct', items: 'Kurta set, Maroon, S ×1', place: 'Pokhara', payment: 'COD', total: 3200, state: 'Delivered' },
  { id: 1042, customer: 'Sujan Basnet', channel: 'Pasted chat', time: '20 Oct', items: 'Cargo pants, Olive, L ×1', place: 'Butwal', payment: 'COD', total: 2600, state: 'Returned' },
  { id: 1041, customer: 'Puja Thapa', channel: 'Messenger', time: '19 Oct', items: 'Cotton kurtha, White, M ×2', place: 'Lalitpur', payment: 'Khalti', total: 3300, state: 'Delivered' },
];

// What CashSync read from each chat message (shown on the Chat inbox screen)
export const messages = [
  { id: 1, from: 'Sita Gurung', channel: 'Messenger', time: '10:42', state: 'New',
    text: 'bro yo kalo hoodie L size euta, Chabahil ma deliver garnu. esewa ma pay garchu',
    fields: [['Product', 'Hoodie', 'read'], ['Colour', 'Black', 'read'], ['Size', 'L', 'read'], ['Quantity', '1', 'read'], ['Place', 'Chabahil', 'read'], ['Payment', 'eSewa', 'read']] },
  { id: 2, from: 'Anish Karki', channel: 'Messenger', time: '10:15', state: 'New',
    text: 'olive cargo M size chahiyo, Baneshwor. cash on delivery hunchha?',
    fields: [['Product', 'Cargo pants', 'read'], ['Colour', 'Olive', 'read'], ['Size', 'M', 'read'], ['Quantity', '1', 'check'], ['Place', 'Baneshwor', 'read'], ['Payment', 'COD', 'read']] },
  { id: 3, from: 'Nisha Rai', channel: 'Messenger', time: '09:12', state: 'New', missing: 'size',
    text: 'denim jacket ekdam ramro cha, Bhaktapur samma pathaunu milcha?',
    fields: [['Product', 'Denim jacket', 'read'], ['Colour', 'Blue', 'check'], ['Size', '—', 'missing'], ['Quantity', '1', 'check'], ['Place', 'Bhaktapur', 'read'], ['Payment', 'COD', 'check']] },
  { id: 4, from: 'Kiran Magar', channel: 'Pasted chat', time: '08:47', state: 'New', missing: 'place',
    text: 'grey fleece L wala, esewa ma pay garchu',
    fields: [['Product', 'Fleece jacket', 'read'], ['Colour', 'Grey', 'read'], ['Size', 'L', 'read'], ['Quantity', '1', 'check'], ['Place', '—', 'missing'], ['Payment', 'eSewa', 'read']] },
  { id: 5, from: 'Ramesh Poudel', channel: 'Messenger', time: '08:20', state: 'Not an order',
    text: 'dai shop kati baje samma khulla huncha?', fields: [] },
  { id: 6, from: 'Asmita KC', channel: 'Messenger', time: 'Yesterday', state: 'Order made',
    text: 'white kurtha S size, Kalanki. COD please',
    fields: [['Product', 'Cotton kurtha', 'read'], ['Colour', 'White', 'read'], ['Size', 'S', 'read'], ['Quantity', '1', 'read'], ['Place', 'Kalanki', 'read'], ['Payment', 'COD', 'read']] },
];

export const parcels = [
  { orderId: 1045, customer: 'Bibek Adhikari', courier: 'Pathao', place: 'Thamel', daysOut: 1, cod: 0, state: 'Out' },
  { orderId: 1044, customer: 'Sita Gurung', courier: 'Own rider', place: 'Chabahil', daysOut: 1, cod: 1650, state: 'Out' },
  { orderId: 1039, customer: 'Hari Bhandari', courier: 'Upaya', place: 'Chitwan', daysOut: 4, cod: 2400, state: 'Late' },
  { orderId: 1038, customer: 'Laxmi Shrestha', courier: 'Pathao', place: 'Kirtipur', daysOut: 2, cod: 3000, state: 'Out' },
  { orderId: 1043, customer: 'Manisha Tamang', courier: 'Upaya', place: 'Pokhara', daysOut: 3, cod: 3200, state: 'Delivered' },
  { orderId: 1042, customer: 'Sujan Basnet', courier: 'Upaya', place: 'Butwal', daysOut: 5, cod: 2600, state: 'Returned' },
];

export const customers = [
  { name: 'Sita Gurung', place: 'Chabahil', orders: 9, spent: 21450, returns: 0, last: 'Today', tag: 'Regular' },
  { name: 'Puja Thapa', place: 'Lalitpur', orders: 7, spent: 19800, returns: 0, last: 'Today', tag: 'Regular' },
  { name: 'Anish Karki', place: 'Baneshwor', orders: 3, spent: 7600, returns: 0, last: 'Today', tag: 'Regular' },
  { name: 'Manisha Tamang', place: 'Pokhara', orders: 4, spent: 11250, returns: 1, last: '20 Oct', tag: 'Regular' },
  { name: 'Sujan Basnet', place: 'Butwal', orders: 5, spent: 9900, returns: 3, last: '20 Oct', tag: 'Returns often' },
  { name: 'Rojina Maharjan', place: 'Patan', orders: 6, spent: 15600, returns: 0, last: '28 Aug', tag: 'Quiet' },
  { name: 'Prakash Joshi', place: 'Dharan', orders: 4, spent: 10200, returns: 1, last: '2 Sep', tag: 'Quiet' },
  { name: 'Kiran Magar', place: '—', orders: 1, spent: 0, returns: 0, last: 'Today', tag: 'New' },
];

// Daily sales for the last seven days, in rupees (adds up to Rs 1,74,950)
export const weekSales = [
  { day: 'Fri', amount: 22400 }, { day: 'Sat', amount: 31800 }, { day: 'Sun', amount: 26200 },
  { day: 'Mon', amount: 18900 }, { day: 'Tue', amount: 27500 }, { day: 'Wed', amount: 27500 },
  { day: 'Thu', amount: 20650 },
];

export const cashFlow = {
  'This month': { sales: 412500, costs: { Stock: 190000, Delivery: 28000, Ads: 22000, Rent: 16000, Packaging: 9000 } },
  'Last month': { sales: 368200, costs: { Stock: 176000, Delivery: 25600, Ads: 18000, Rent: 16000, Packaging: 9000 } },
};

// "Rs 1,74,950": Nepali digit grouping
export const rs = (n) => `Rs ${n.toLocaleString('en-IN')}`;

export const piecesOf = (p) => SIZES.reduce((sum, s) => sum + p.stock[s], 0);

// Every product size at or below the low-stock line, emptiest first
export const lowSizes = () =>
  products
    .flatMap((p) => SIZES.filter((s) => p.stock[s] <= LOW).map((s) => ({ ...p, size: s, left: p.stock[s] })))
    .sort((a, b) => a.left - b.left);
