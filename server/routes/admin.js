const express = require("express");
const router = express.Router();
const Post = require("../model/Post");
const User = require("../model/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminLayout = "../views/layouts/admin";
const jwtSecret = process.env.JWT_SECRET;

/**
 *
 * Check Login
 */
const authMiddleware = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
};
// Routes
// GET
// Admin-loging page

router.get("/admin", async (req, res) => {
  try {
    const locals = {
      title: "Admin",
      description: "Simple blog created with NodeJs, Express and MongoDB",
    };

    res.render("admin/index", { locals, layout: adminLayout });
  } catch (err) {
    console.log(err);
  }
});

/**
 * GET /
 * Admin Dashboard
 */
router.get("/dashboard", authMiddleware, async (req, res) => {
  try {
    const locals = {
      title: "Dashboard",
      description: "Simple Blog created with NodeJs, Express & MongoDb.",
    };

    const data = await Post.find();
    res.render("admin/dashboard", {
      locals,
      data,
      layout: adminLayout,
    });
  } catch (error) {
    console.log(error);
  }
});

// Routes
// GET
// Admin-check login

router.get("/login", (req, res) => {
  res.render("admin/login", {
    currentRoute: "/login",
    layout: adminLayout,
  });
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, jwtSecret);
    res.cookie("token", token, { httpOnly: true });
    res.redirect("/dashboard");
  } catch (error) {
    console.log(error);
  }
});

// Routes
// GET
// Admin-create- new post

router.get("/add-post", authMiddleware, async (req, res) => {
  try {
    const locals = {
      title: "Add Post",
      description: "Simple Blog created with NodeJs, Express & MongoDb.",
    };

    const data = await Post.find();
    res.render("admin/add-post", {
      locals,
      data,
      layout: adminLayout,
    });
  } catch (error) {
    console.log(error);
  }
});

// Routes
// post
// Admin-create- new post
router.post("/add-post", authMiddleware, async (req, res) => {
  try {
    try {
      const newPost = new Post({
        title: req.body.title,
        body: req.body.body,
      });

      await Post.create(newPost);
      res.redirect("/dashboard");
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
});

// Routes
// GET
// Admin-Edit Post

router.get("/edit-post/:id", authMiddleware, async (req, res) => {
  try {
    const locals = {
      title: "Edit Post",
      description: "Free NodeJs User Management System",
    };

    const data = await Post.findOne({ _id: req.params.id });

    res.render("admin/edit-post", {
      locals,
      data,
      layout: adminLayout,
    });
  } catch (error) {
    console.log(error);
  }
});
// Routes
// PUT
// Admin-Edit Post

router.put("/edit-post/:id", authMiddleware, async (req, res) => {
  try {
    await Post.findByIdAndUpdate(req.params.id, {
      title: req.body.title,
      body: req.body.body,
      updatedAt: Date.now(),
    });

    res.redirect(`/edit-post/${req.params.id}`);
  } catch (error) {
    console.log(error);
  }
});

// PUT
// Admin-Delete post

router.delete("/delete-post/:id", authMiddleware, async (req, res) => {
  try {
    await Post.deleteOne({ _id: req.params.id });
    res.redirect("/dashboard");
  } catch (error) {
    console.log(error);
  }
});

// Routes
// GET
// Admin-Register

router.get("/register", (req, res) => {
  res.render("admin/register", {
    currentRoute: "/register",
    layout: adminLayout,
  });
});

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const user = await User.create({ username, password: hashedPassword });
      return res.status(201).json({ message: "User Created", user });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: "User already in use" });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  } catch (error) {
    console.log(error);
  }
});

// router.post("/register", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     if (!username || !password) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);

//     try {
//       const user = await User.create({ username, password: hashedPassword });
//       return res
//         .status(201)
//         .json({ message: "User created successfully", user });
//     } catch (error) {
//       if (error.code === 11000) {
//         return res.status(409).json({ message: "Username already in use" });
//       }
//       return res.status(500).json({ message: "Internal server error" });
//     }
//   } catch (error) {
//     console.error("Register Error:", error);
//     return res.status(500).json({ message: "Something went wrong" });
//   }
// });

//

// Routes
// GET
// Admin-dashboard

router.get("/dashboard", (req, res) => {
  res.render("admin/dashboard");
});

// router.post("/register", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     if (req.body.username === "admin2" && req.body.password === password) {
//       res.send("You are logged in.");
//     } else {
//       res.send("Wrong username or password");
//     }
//   } catch (error) {
//     console.log(error);
//   }
// });

// router.post("/admin", async (req, res) => {
//   try {
//     const locals = {
//       title: "Admin",
//       description: "Simple blog created with NodeJs, Express and MongoDB",
//     };
//     const { username, password } = req.body;
//     if (req.body.username === "admin2" && req.body.password === password) {
//       res.send("you just logged in");
//     } else {
//       res.send("wrong username or password");
//     }

//     // res.render("admin/index", { locals, layout: adminLayout });
//   } catch (err) {
//     console.log(err);
//   }
// });

// Routes
// GET
// Admin-logout
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

module.exports = router;
