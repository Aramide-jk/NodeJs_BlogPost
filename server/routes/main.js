const express = require("express");
const router = express.Router();
const Post = require("../model/Post");

// Routes
// GET
// HOME
router.get("/", async (req, res) => {
  try {
    const locals = {
      title: "NodeJs Blog",
      description: "Simple blog created with NodeJs, Express and MongoDB",
    };
    let perPage = 10;
    let page = req.query.page || 1;

    const data = await Post.aggregate([{ $sort: { createAt: -1 } }])
      .skip(perPage * page - perPage)
      .limit(perPage)
      .exec();

    const count = await Post.countDocuments();
    const nextPage = parseInt(page) + 1;
    const hasNextPage = nextPage <= Math.ceil(count / perPage);

    res.render("index", {
      locals,
      data,
      current: page,
      nextPage: hasNextPage ? nextPage : null,
      currentRoute: "/",
    });
  } catch (err) {
    console.log(err);
  }
});

// GET
//post :id

router.get("/post/:id", async (req, res) => {
  try {
    let slug = req.params.id;

    const data = await Post.findById({ _id: slug });

    const locals = {
      title: data.title,
      description: "Simple Blog created with NodeJs, Express & MongoDb.",
      currentRoute: `/post/${slug}`,
    };

    res.render("post", {
      locals,
      data,
      // currentRoute: `/post/${slug}`,
    });
  } catch (error) {
    console.log(error);
  }
});

// GET
//post- search

router.post("/search", async (req, res) => {
  try {
    const locals = {
      title: "search",
      description: "Simple Blog created with NodeJs, Express & MongoDb.",
    };

    let searchTerm = req.body.searchTerm;
    const searchNoSpecialChar = searchTerm.replace(
      /[`~!@#$%^&*()_|+\-=?;:'",.<>\{\}\[\]\\\/]/gi,
      ""
    );

    const data = await Post.find({
      $or: [
        { title: { $regex: searchNoSpecialChar, $options: "i" } },
        { body: { $regex: searchNoSpecialChar, $options: "i" } },
      ],
    });
    res.render("search", { locals, data });
  } catch (error) {
    console.log(error);
  }
});

// GET
// contact
router.get("/contact", (req, res) => {
  res.render("contact", {
    currentRoute: "/contact",
  });
});

// GET
// register
router.get("/admin/register", (req, res) => {
  res.render("register", {
    currentRoute: "/register",
  });
});

// GET
// login
router.get("/admin/login", (req, res) => {
  res.render("login", {
    currentRoute: "/login",
  });
});

// about
router.get("/about", (req, res) => {
  res.render("about", {
    currentRoute: "/about",
  });
});

module.exports = router;

// try {
//   const data = await Post.find();
//   res.render("index", { locals, data });
// } catch (err) {
//   console.log(err);
// }

// function insertPostData() {
//   Post.insertMany([
//     {
//       title: "Building ",
//       body: "This is a blog created with NodeJs, Express and MongoDB",
//     },
//     {
//       title: "Building ",
//       body: "This is a blog created with NodeJs, Express and MongoDB",
//     },
//     {
//       title: "Building  of blog",
//       body: "This is a blog created with NodeJs, Express and MongoDB",
//     },
//     {
//       title: "Building blogs",
//       body: "This is a blog created with NodeJs, Express and MongoDB",
//     },
//   ]);
// }
// insertPostData();
