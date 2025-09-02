const express = require(`express`);

/** create object that instances of express */
const app = express();

/** define port of server */
const PORT = 4001;

/** load library cors */
const cors = require(`cors`);

/** open CORS policy */
app.use(cors());

/** route to access uploaded file */
require('dotenv').config();
/** define all routes */
const userRoute = require('./routes/users_routes');
app.use('/users', userRoute);

const { authenticateSiswa, authenticateStan } = require('./controllers/auth.controller');
const siswaRoute = require('./routes/siswa_routes');
app.use('/siswa', siswaRoute);
app.use('/siswa/login', authenticateSiswa)
const stanRoute = require('./routes/stan_routes');
 app.use('/admin', stanRoute);
 app.use('/admin/login' , authenticateStan)
 const menuRoute = require('./routes/menu.route');
 app.use('/menu', menuRoute);
 const diskonRoute = require('./routes/diskon.routes');
 app.use('/diskon', diskonRoute)
 const mdiskonRoute = require('./routes/menu_diskon.route');
 app.use('/menudisc', mdiskonRoute)
 const transaksiRoute = require('./routes/transaksi.route');
 app.use('/order', transaksiRoute)
app.use(express.static(__dirname));

/** run server based on defined port */
app.listen(PORT, () => {
  console.log(`Server of Escape Canteen runs on port ${PORT}`);
});