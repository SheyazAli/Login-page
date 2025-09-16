const express = require("express");
const app = express();
const hbs = require("hbs");
const session = require("express-session");
const nocache = require("nocache");
require("dotenv").config();
//const fs = require('fs');


app.use(express.static("public"));
app.set("view engine", "hbs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session control
app.use(
  session({
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: true,
  })
);

// Cache control
app.use(nocache());
app.use((req, res, next) => {
  res.header(
    "Cache-Control",
    "no-cache, private, no-store, must-revalidate, max-stale=0, post-check=0, pre-check=0"
  );
  next();
});

// Middleware: redirect logged-in users away from login page
function redirectIfLoggedIn(req, res, next) {
  if (req.session.user) {
    return res.redirect("/home");
  }
  next();
}

// Middleware: protect private routes
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/");
  }
  next();
}

// Middleware: protect admin routes
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.type !== "admin") {
    req.session.alert = "Only admins are allowed!";
    return res.redirect("/home");
  }
  next();
}

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).send('Something broke')
})


// const username = process.env.USERNAME;
// const password = process.env.PASSWORD;
// const userAdmin = process.env.USERADMIN;
// const passAdmin = process.env.PASSADMIN;

let credentials = [];
try {
  credentials = JSON.parse(process.env.CREDENTIALS);
} catch (err) {
  console.error("Error parsing CREDENTIALS:", err.message);
}
const port = process.env.PORT;

// Show login page
app.get("/", redirectIfLoggedIn, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.render("login");
});

// Verify login
app.post("/verify", (req, res) => {
  const { username, password } = req.body;

  const foundUser = credentials.find(
    (u) => u.username === username && u.password === password
  );

  if (foundUser) {
    req.session.user = { type: foundUser.type, name: foundUser.username };
    res.redirect("/home");
  } else {
    res.render("login", { msg: "Invalid credentials" });
  }
});

// Home route (common for both user and admin)
app.get("/home", requireLogin, (req, res) => {
  const alert = req.session.alert;
  req.session.alert = null; // clear it
  res.render("home", { user: req.session.user.name, type: req.session.user.type, alert });
});

// Report route (only for admins)
app.get("/report", requireAdmin, (req, res) => {
  res.render("report", { user: req.session.user.name });
});

// Logout route
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.send("Error logging out");
    }
    res.clearCookie("connect.sid"); // delete session cookie
    res.redirect("/");
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

