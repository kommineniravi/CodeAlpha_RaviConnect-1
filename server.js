const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 5001;

const MONGO_URI =
  "mongodb://127.0.0.1:27017/raviconnect";

app.use(cors());

app.use(
  express.json({
    limit: "50mb"
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "50mb"
  })
);

const frontendPath = path.join(
  __dirname,
  ".."
);

app.use(
  express.static(frontendPath)
);

// ======================================================
// PASSWORD
// ======================================================

function hashPassword(password) {
  return crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");
}

// ======================================================
// USER MODEL
// ======================================================

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  username: {
    type: String,
    unique: true,
    sparse: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true
  },

  bio: {
    type: String,
    default: "Welcome to RaviConnect! 🚀"
  },

  avatar: {
    type: String,
    default: ""
  },

  followers: {
    type: [String],
    default: []
  },

  following: {
    type: [String],
    default: []
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User =
  mongoose.model("User", userSchema);

// ======================================================
// POST MODEL
// ======================================================

const postSchema = new mongoose.Schema({
  userId: String,

  userName: String,

  text: {
    type: String,
    default: ""
  },

  image: {
    type: String,
    default: ""
  },

  likes: {
    type: [String],
    default: []
  },

  comments: [
    {
      userId: String,
      userName: String,
      text: String,

      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Post =
  mongoose.model("Post", postSchema);

// ======================================================
// REEL MODEL
// ======================================================

const reelSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },

  userName: {
    type: String,
    required: true
  },

  caption: {
    type: String,
    default: ""
  },

  video: {
    type: String,
    required: true
  },

  thumbnail: {
    type: String,
    default: ""
  },

  music: {
    type: String,
    default: "Original Audio"
  },

  likes: {
    type: [String],
    default: []
  },

  comments: [
    {
      userId: String,
      userName: String,
      text: String,

      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],

  views: {
    type: Number,
    default: 0
  },

  shares: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Reel =
  mongoose.model("Reel", reelSchema);

// ======================================================
// NOTIFICATION MODEL
// ======================================================

const notificationSchema =
  new mongoose.Schema({

    userId: String,

    fromUserId: String,

    type: String,

    message: String,

    read: {
      type: Boolean,
      default: false
    },

    createdAt: {
      type: Date,
      default: Date.now
    }

  });

const Notification =
  mongoose.model(
    "Notification",
    notificationSchema
  );

// ======================================================
// HEALTH
// ======================================================

app.get(
  "/api/health",
  (req, res) => {

    res.json({
      success: true,
      message:
        "RaviConnect backend is running!"
    });

  }
);

// ======================================================
// REGISTER
// ======================================================

app.post(
  "/api/register",
  async (req, res) => {

    try {

      const {
        name,
        email,
        password
      } = req.body;

      if (
        !name ||
        !email ||
        !password
      ) {

        return res.status(400).json({
          success: false,
          message:
            "All fields are required."
        });

      }

      const cleanEmail =
        email
          .toLowerCase()
          .trim();

      const existing =
        await User.findOne({
          email: cleanEmail
        });

      if (existing) {

        return res.status(400).json({
          success: false,
          message:
            "Email already registered."
        });

      }

      const username =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .slice(0, 15) +
        Math.floor(
          Math.random() * 9999
        );

      const user =
        await User.create({

          name:
            name.trim(),

          username,

          email:
            cleanEmail,

          password:
            hashPassword(password),

          bio:
            "New RaviConnect creator 🚀"

        });

      res.json({

        success: true,

        message:
          "Account created successfully!",

        user: formatUser(user)

      });

    } catch (error) {

      console.error(
        "Register error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Registration failed."
      });

    }

  }
);

// ======================================================
// LOGIN
// ======================================================

app.post(
  "/api/login",
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;

      const user =
        await User.findOne({
          email:
            email
              .toLowerCase()
              .trim()
        });

      if (!user) {

        return res.status(401).json({
          success: false,
          message:
            "Invalid email or password."
        });

      }

      if (
        user.password !==
        hashPassword(password)
      ) {

        return res.status(401).json({
          success: false,
          message:
            "Invalid email or password."
        });

      }

      res.json({

        success: true,

        message:
          "Login successful!",

        user:
          formatUser(user)

      });

    } catch (error) {

      console.error(
        "Login error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Login failed."
      });

    }

  }
);

// ======================================================
// FORMAT USER
// ======================================================

function formatUser(user) {

  return {

    id:
      user._id.toString(),

    _id:
      user._id.toString(),

    name:
      user.name,

    username:
      user.username || "",

    email:
      user.email,

    bio:
      user.bio || "",

    avatar:
      user.avatar || "",

    followers:
      user.followers || [],

    following:
      user.following || [],

    followersCount:
      (user.followers || []).length,

    followingCount:
      (user.following || []).length

  };

}

// ======================================================
// POSTS - GET
// ======================================================

app.get(
  "/api/posts",
  async (req, res) => {

    try {

      const posts =
        await Post.find()
          .sort({
            createdAt: -1
          })
          .limit(100);

      res.json({

        success: true,

        posts

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Could not load posts."
      });

    }

  }
);

// ======================================================
// POSTS - CREATE
// ======================================================

app.post(
  "/api/posts",
  async (req, res) => {

    try {

      const {
        userId,
        userName,
        text,
        image
      } = req.body;

      const post =
        await Post.create({

          userId,

          userName,

          text:
            text || "",

          image:
            image || ""

        });

      res.json({

        success: true,

        post

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// POST LIKE
// ======================================================

app.post(
  "/api/posts/:id/like",
  async (req, res) => {

    try {

      const {
        userId
      } = req.body;

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {

        return res.status(404).json({
          success: false
        });

      }

      const index =
        post.likes.indexOf(userId);

      if (index === -1) {

        post.likes.push(userId);

      } else {

        post.likes.splice(
          index,
          1
        );

      }

      await post.save();

      res.json({

        success: true,

        liked:
          index === -1,

        likes:
          post.likes

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// POST COMMENTS
// ======================================================

app.post(
  "/api/posts/:id/comments",
  async (req, res) => {

    try {

      const {
        userId,
        userName,
        text
      } = req.body;

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {

        return res.status(404).json({
          success: false
        });

      }

      post.comments.push({

        userId,

        userName,

        text

      });

      await post.save();

      res.json({

        success: true,

        comments:
          post.comments

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// USERS
// ======================================================

app.get(
  "/api/users",
  async (req, res) => {

    try {

      const users =
        await User.find()
          .select("-password")
          .limit(100);

      res.json({

        success: true,

        users:
          users.map(formatUser)

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// SEARCH USERS
// ======================================================

app.get(
  "/api/users/search",
  async (req, res) => {

    try {

      const q =
        req.query.q || "";

      const users =
        await User.find({

          $or: [

            {
              name: {
                $regex: q,
                $options: "i"
              }
            },

            {
              username: {
                $regex: q,
                $options: "i"
              }
            },

            {
              email: {
                $regex: q,
                $options: "i"
              }
            }

          ]

        })
          .select("-password")
          .limit(30);

      res.json({

        success: true,

        users:
          users.map(formatUser)

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// FOLLOW
// ======================================================

app.post(
  "/api/users/:id/follow",
  async (req, res) => {

    try {

      const {
        followerId
      } = req.body;

      const target =
        await User.findById(
          req.params.id
        );

      const follower =
        await User.findById(
          followerId
        );

      if (!target || !follower) {

        return res.status(404).json({
          success: false,
          message:
            "User not found."
        });

      }

      if (
        target._id.toString() ===
        follower._id.toString()
      ) {

        return res.status(400).json({
          success: false,
          message:
            "You cannot follow yourself."
        });

      }

      const targetId =
        target._id.toString();

      const followerIdString =
        follower._id.toString();

      if (
        !target.followers.includes(
          followerIdString
        )
      ) {

        target.followers.push(
          followerIdString
        );

      }

      if (
        !follower.following.includes(
          targetId
        )
      ) {

        follower.following.push(
          targetId
        );

      }

      await target.save();

      await follower.save();

      await Notification.create({

        userId:
          targetId,

        fromUserId:
          followerIdString,

        type:
          "follow",

        message:
          `${follower.name} started following you.`

      });

      res.json({

        success: true,

        following: true,

        followers:
          target.followers,

        followersCount:
          target.followers.length

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// UNFOLLOW
// ======================================================

app.delete(
  "/api/users/:id/follow",
  async (req, res) => {

    try {

      const {
        followerId
      } = req.body;

      const target =
        await User.findById(
          req.params.id
        );

      const follower =
        await User.findById(
          followerId
        );

      if (!target || !follower) {

        return res.status(404).json({
          success: false
        });

      }

      const targetId =
        target._id.toString();

      const followerIdString =
        follower._id.toString();

      target.followers =
        target.followers.filter(
          id =>
            id !== followerIdString
        );

      follower.following =
        follower.following.filter(
          id =>
            id !== targetId
        );

      await target.save();

      await follower.save();

      res.json({

        success: true,

        following: false,

        followers:
          target.followers,

        followersCount:
          target.followers.length

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// PROFILE
// ======================================================

app.get(
  "/api/profile/:id",
  async (req, res) => {

    try {

      const user =
        await User.findById(
          req.params.id
        ).select("-password");

      if (!user) {

        return res.status(404).json({
          success: false,
          message:
            "Profile not found."
        });

      }

      const posts =
        await Post.find({
          userId:
            req.params.id
        }).sort({
          createdAt: -1
        });

      const reels =
        await Reel.find({
          userId:
            req.params.id
        }).sort({
          createdAt: -1
        });

      const followerUsers =
        await User.find({
          _id: {
            $in:
              user.followers
          }
        }).select("-password");

      const followingUsers =
        await User.find({
          _id: {
            $in:
              user.following
          }
        }).select("-password");

      res.json({

        success: true,

        user:
          formatUser(user),

        posts,

        reels,

        followerUsers:
          followerUsers.map(
            formatUser
          ),

        followingUsers:
          followingUsers.map(
            formatUser
          ),

        stats: {

          posts:
            posts.length,

          reels:
            reels.length,

          followers:
            user.followers.length,

          following:
            user.following.length

        }

      });

    } catch (error) {

      console.error(
        "Profile error:",
        error
      );

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// PROFILE SHARE
// ======================================================

app.get(
  "/api/profile/:id/share",
  async (req, res) => {

    try {

      const user =
        await User.findById(
          req.params.id
        ).select(
          "name username"
        );

      if (!user) {

        return res.status(404).json({
          success: false
        });

      }

      res.json({

        success: true,

        profile: {

          id:
            user._id.toString(),

          name:
            user.name,

          username:
            user.username || "",

          shareUrl:
            `http://localhost:${PORT}/?profile=${user._id}`

        }

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// NOTIFICATIONS
// ======================================================

app.get(
  "/api/notifications/:userId",
  async (req, res) => {

    try {

      const notifications =
        await Notification.find({

          userId:
            req.params.userId

        })
          .sort({
            createdAt: -1
          })
          .limit(50);

      res.json({

        success: true,

        notifications

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// REELS - GET ALL
// ======================================================

app.get(
  "/api/reels",
  async (req, res) => {

    try {

      const reels =
        await Reel.find()
          .sort({
            createdAt: -1
          })
          .limit(100);

      res.json({

        success: true,

        reels

      });

    } catch (error) {

      console.error(
        "Reels error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Could not load reels."
      });

    }

  }
);

// ======================================================
// CREATE REEL
// ======================================================

app.post(
  "/api/reels",
  async (req, res) => {

    try {

      const {
        userId,
        userName,
        caption,
        video,
        thumbnail,
        music
      } = req.body;

      if (
        !userId ||
        !userName ||
        !video
      ) {

        return res.status(400).json({

          success: false,

          message:
            "User and video are required."

        });

      }

      const reel =
        await Reel.create({

          userId,

          userName,

          caption:
            caption || "",

          video,

          thumbnail:
            thumbnail || "",

          music:
            music ||
            "Original Audio"

        });

      res.json({

        success: true,

        reel

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// REEL LIKE
// ======================================================

app.post(
  "/api/reels/:id/like",
  async (req, res) => {

    try {

      const {
        userId
      } = req.body;

      const reel =
        await Reel.findById(
          req.params.id
        );

      if (!reel) {

        return res.status(404).json({
          success: false
        });

      }

      const index =
        reel.likes.indexOf(userId);

      if (index === -1) {

        reel.likes.push(userId);

      } else {

        reel.likes.splice(
          index,
          1
        );

      }

      await reel.save();

      res.json({

        success: true,

        liked:
          index === -1,

        likes:
          reel.likes,

        likesCount:
          reel.likes.length

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// REEL COMMENT
// ======================================================

app.post(
  "/api/reels/:id/comments",
  async (req, res) => {

    try {

      const {
        userId,
        userName,
        text
      } = req.body;

      const reel =
        await Reel.findById(
          req.params.id
        );

      if (!reel) {

        return res.status(404).json({
          success: false
        });

      }

      reel.comments.push({

        userId,

        userName,

        text

      });

      await reel.save();

      res.json({

        success: true,

        comments:
          reel.comments

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// REEL SHARE
// ======================================================

app.post(
  "/api/reels/:id/share",
  async (req, res) => {

    try {

      const reel =
        await Reel.findById(
          req.params.id
        );

      if (!reel) {

        return res.status(404).json({
          success: false
        });

      }

      reel.shares += 1;

      await reel.save();

      res.json({

        success: true,

        shares:
          reel.shares

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// REEL VIEW
// ======================================================

app.post(
  "/api/reels/:id/view",
  async (req, res) => {

    try {

      const reel =
        await Reel.findById(
          req.params.id
        );

      if (!reel) {

        return res.status(404).json({
          success: false
        });

      }

      reel.views += 1;

      await reel.save();

      res.json({

        success: true,

        views:
          reel.views

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// DEMO USERS
// ======================================================

async function seedUsers() {

  const demoUsers = [

    {
      name:
        "Rahul Kumar",

      username:
        "rahulkumar",

      email:
        "rahul@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Travel • Photography • Creator 🌍",

      avatar:
        "https://i.pravatar.cc/300?img=12"
    },

    {
      name:
        "Priya Sharma",

      username:
        "priyasharma",

      email:
        "priya@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Fashion • Lifestyle • Dreams ✨",

      avatar:
        "https://i.pravatar.cc/300?img=47"
    },

    {
      name:
        "Arjun Reddy",

      username:
        "arjunreddy",

      email:
        "arjun@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Fitness • Cricket • Motivation 🏏",

      avatar:
        "https://i.pravatar.cc/300?img=11"
    },

    {
      name:
        "Emma Wilson",

      username:
        "emmawilson",

      email:
        "emma@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Digital creator • London 🇬🇧",

      avatar:
        "https://i.pravatar.cc/300?img=32"
    },

    {
      name:
        "Daniel Smith",

      username:
        "danielsmith",

      email:
        "daniel@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Tech • Gaming • Innovation 🎮",

      avatar:
        "https://i.pravatar.cc/300?img=68"
    },

    {
      name:
        "Sophia Miller",

      username:
        "sophiamiller",

      email:
        "sophia@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Beauty • Travel • Lifestyle 💕",

      avatar:
        "https://i.pravatar.cc/300?img=44"
    },

    {
      name:
        "Noah Johnson",

      username:
        "noahjohnson",

      email:
        "noah@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Music • Life • Adventures 🎵",

      avatar:
        "https://i.pravatar.cc/300?img=13"
    },

    {
      name:
        "Olivia Brown",

      username:
        "oliviabrown",

      email:
        "olivia@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Art • Fashion • Creativity 🎨",

      avatar:
        "https://i.pravatar.cc/300?img=48"
    },

    {
      name:
        "Liam Davis",

      username:
        "liamdavis",

      email:
        "liam@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Fitness • Sports • Energy 🔥",

      avatar:
        "https://i.pravatar.cc/300?img=14"
    },

    {
      name:
        "Ava Taylor",

      username:
        "avataylor",

      email:
        "ava@raviconnect.com",

      password:
        hashPassword("123456"),

      bio:
        "Creator • Coffee • Travel ☕",

      avatar:
        "https://i.pravatar.cc/300?img=49"
    }

  ];

  for (
    const demo of demoUsers
  ) {

    const existing =
      await User.findOne({
        email:
          demo.email
      });

    if (!existing) {

      await User.create(
        demo
      );

      console.log(
        "Created user:",
        demo.name
      );

    } else {

      let changed =
        false;

      if (
        !existing.username
      ) {

        existing.username =
          demo.username;

        changed = true;

      }

      if (
        !existing.avatar
      ) {

        existing.avatar =
          demo.avatar;

        changed = true;

      }

      if (
        !existing.bio
      ) {

        existing.bio =
          demo.bio;

        changed = true;

      }

      if (changed) {

        await existing.save();

      }

    }

  }

  console.log(
    "All demo users are ready."
  );

}

// ======================================================
// CREATE MORE FOLLOWERS
// ======================================================

async function seedFollows() {

  const users =
    await User.find();

  if (users.length < 5) {

    return;

  }

  for (
    let i = 0;
    i < users.length;
    i++
  ) {

    const user =
      users[i];

    for (
      let j = 0;
      j < users.length;
      j++
    ) {

      if (i === j) {
        continue;
      }

      const other =
        users[j];

      const otherId =
        other._id.toString();

      const userId =
        user._id.toString();

      if (
        (i + j) % 3 === 0
      ) {

        if (
          !user.following.includes(
            otherId
          )
        ) {

          user.following.push(
            otherId
          );

        }

        if (
          !other.followers.includes(
            userId
          )
        ) {

          other.followers.push(
            userId
          );

        }

      }

    }

  }

  await User.bulkSave(users);

  console.log(
    "Demo followers/following ready."
  );

}

// ======================================================
// DEMO POSTS
// ======================================================

async function seedPosts() {

  const count =
    await Post.countDocuments();

  if (count > 0) {

    console.log(
      "Demo posts already exist."
    );

    return;

  }

  const users =
    await User.find();

  if (!users.length) {

    return;

  }

  const images = [

    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",

    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80"

  ];

  const captions = [

    "Exploring the world and creating memories 🌍✨",

    "New day. New goals. New energy! ✨",

    "Training hard and staying consistent 💪",

    "London vibes today 🇬🇧❤️",

    "Building the future with technology 🚀",

    "Beautiful moments are everywhere 💕",

    "Music is life 🎵🔥",

    "Creating something amazing today!"

  ];

  const posts = [];

  for (
    let i = 0;
    i < images.length;
    i++
  ) {

    const user =
      users[
        i % users.length
      ];

    posts.push({

      userId:
        user._id.toString(),

      userName:
        user.name,

      text:
        captions[i],

      image:
        images[i]

    });

  }

  await Post.insertMany(
    posts
  );

  console.log(
    "Demo posts created."
  );

}

// ======================================================
// 20 DEMO REELS
// ======================================================

async function seedReels() {

  const users =
    await User.find();

  if (
    users.length === 0
  ) {

    console.log(
      "No users available for reels."
    );

    return;

  }

  const videos = [

    "https://cdn.coverr.co/videos/coverr-a-man-walking-in-a-field-1574/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-woman-walking-in-a-city-1572/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-man-working-out-1573/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-aerial-view-of-a-city-1575/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-coding-on-a-laptop-1576/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-beautiful-mountain-landscape-1577/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-friends-having-fun-1578/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-man-playing-sports-1579/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-airplane-flying-1580/1080p.mp4",

    "https://cdn.coverr.co/videos/coverr-modern-computer-setup-1581/1080p.mp4"

  ];

  const captions = [

    "Golden hour adventures 🌅",

    "City life hits different ✨",

    "Never skip leg day 💪🔥",

    "City lights and good vibes 🌃",

    "Building the future 🚀",

    "Nature therapy 🌿",

    "Best moments with friends ❤️",

    "Cricket energy 🏏🔥",

    "Travel diary ✈️",

    "My tech setup 💻🔥",

    "Keep moving forward 🚀",

    "Weekend vibes 😎",

    "Dream big. Work hard. ✨",

    "Life is beautiful 🌍",

    "Create your own story 📸",

    "Positive energy only ☀️",

    "Small steps every day 💯",

    "Chasing new adventures 🏔️",

    "Good music. Good mood. 🎵",

    "Make today unforgettable ❤️"

  ];

  const music = [

    "Sunset Dreams",

    "City Lights",

    "Power Mode",

    "Night Drive",

    "Future Bass",

    "Nature Sounds",

    "Weekend Vibes",

    "Stadium Energy",

    "Travel Song",

    "Digital World",

    "Motivation Mix",

    "Summer Beat",

    "Dreams",

    "Beautiful Life",

    "Original Audio",

    "Good Energy",

    "Daily Motivation",

    "Adventure",

    "Trending Beat",

    "RaviConnect Original"

  ];

  // If fewer than 20 reels exist,
  // add enough to reach 20.

  const existingCount =
    await Reel.countDocuments();

  const needed =
    20 - existingCount;

  if (needed <= 0) {

    console.log(
      `Reels already available: ${existingCount}`
    );

    return;

  }

  const newReels = [];

  for (
    let i = 0;
    i < needed;
    i++
  ) {

    const user =
      users[
        i % users.length
      ];

    const video =
      videos[
        i % videos.length
      ];

    const caption =
      captions[
        (existingCount + i) %
        captions.length
      ];

    const song =
      music[
        (existingCount + i) %
        music.length
      ];

    newReels.push({

      userId:
        user._id.toString(),

      userName:
        user.name,

      caption,

      video,

      music:
        song,

      views:
        Math.floor(
          Math.random() * 50000
        ),

      shares:
        Math.floor(
          Math.random() * 1000
        )

    });

  }

  await Reel.insertMany(
    newReels
  );

  console.log(
    `${newReels.length} new demo reels added.`
  );

}

// ======================================================
// DELETE ALL REELS - OPTIONAL API
// ======================================================

app.delete(
  "/api/reels/all",
  async (req, res) => {

    try {

      await Reel.deleteMany({});

      res.json({

        success: true,

        message:
          "All reels deleted."

      });

    } catch (error) {

      res.status(500).json({
        success: false
      });

    }

  }
);

// ======================================================
// FRONTEND FALLBACK
// ======================================================

app.use(
  (req, res) => {

    res.sendFile(
      path.join(
        frontendPath,
        "index.html"
      )
    );

  }
);

// ======================================================
// START
// ======================================================

async function startServer() {

  try {

    await mongoose.connect(
      MONGO_URI
    );

    console.log(
      "MongoDB connected successfully!"
    );

    await seedUsers();

    await seedFollows();

    await seedPosts();

    await seedReels();

    app.listen(
      PORT,
      () => {

        console.log(
          "================================="
        );

        console.log(
          "RaviConnect backend running!"
        );

        console.log(
          `http://localhost:${PORT}`
        );

        console.log(
          "================================="
        );

      }
    );

  } catch (error) {

    console.error(
      "MongoDB connection error:",
      error
    );

  }

}

startServer();