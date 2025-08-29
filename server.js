const express = require('express')
const app = express()
const hbs = require('hbs')
const session = require('express-session')
const nocache = require('nocache')
require('dotenv').config();


app.use(express.static('public'))
app.set('view engine','hbs')
app.use(express.json())
// session countroll
app.use(express.urlencoded({extended:true}))
app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
}))
// cache countroll
app.use(nocache());
app.use((req, res, next) => {
  res.header('Cache-Control', 'no-cache, private, no-store, must-revalidate, max-stale=0, post-check=0, pre-check=0');
  next();
});

// function to prevent going back to login page
function isLoggedIn(req, res, next) {
  if (req.session.user) {
    return res.redirect('/home'); 
  }
  next();
}

const username = process.env.USERNAME;
const password = process.env.PASSWORD;
const port = process.env.PORT;

// Show login if not logged in

app.get('/', (req, res) => {
  if (req.session.user) {
    res.redirect('/home');
  } else {
    res.render('login');
  }
});

// Verify login
app.post('/verify', (req, res) => {
  if (req.body.username === username && req.body.password === password) {
    // store user in session
    req.session.user = req.body.username;   
    res.redirect('/home');
  } else {
    res.render('login', {msg:"Invalid credentials"});
  }
});

// Home route
app.get('/home', (req, res) => {
  if (req.session.user) {
    res.render('home');
  } else {
    res.redirect('/');
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.send("Error logging out");
    }
    // delete session cookie
    res.clearCookie('connect.sid'); 
    res.redirect('/');
  });
});


app.listen(port)

