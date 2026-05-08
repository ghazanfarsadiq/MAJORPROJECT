if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const express = require('express');
const app = express();
const port = 3000;
const mongoose = require('mongoose');
const dns = require('dns');
const path = require('path');
const ejsMate = require('ejs-mate');
const methodOverride = require('method-override');
const ExpressError = require('./utils/ExpressError.js')
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

dns.setServers(['8.8.8.8', '8.8.4.4']);


const listingsRouter = require('./routes/listing.js')
const reviewsRouter = require('./routes/review.js')
const userRouter = require('./routes/user.js')

app.use(methodOverride('_method'));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true })); 

const dbUrl = process.env.ATLASDB_URL


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET 
    },
    touchAfter: 24 * 60 * 60
})

store.on('error', (err)=>{
    console.log('Session store error', err);
})

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, //1 week
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}

//home route  

// app.get('/', (req, res) => {
//     res.send('Hello World');
// })



app.use(session(sessionOptions))
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.currentUser = req.user;
    next();
})

// app.get('/demouser', async (req, res) => {
//     const user = new User({
//         email: 'demo@example.com',
//         username: 'demouser'
//     })
//     let registeredUser = await User.register(user, 'hello123');
//     res.send(registeredUser);
// })

//connect to MongoDB

main().then(() => console.log('Connected to MongoDB'))
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect(dbUrl);

    // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

//start server 

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})

app.use('/listings', listingsRouter);
app.use('/listings/:id/reviews', reviewsRouter);
app.use('/', userRouter);

//error handling

app.all('/*path', (req, res, next) => {
    next(new ExpressError(404, 'Page Not Found'));
})

app.use((err, req, res, next) => {
    let { statusCode, message } = err
    res.status(statusCode || 500).render('error.ejs', { err });
})