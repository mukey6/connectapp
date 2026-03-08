const { User, Post } = require('../models');
const { AuthenticationError } = require('apollo-server-express');
const { signToken } = require('../utils/auth');

const resolvers = {
  Query: {
    // get the logged in user
    me: async (parent, args, context) => {
      if (context.user) {
        const userData = await User.findOne({ _id: context.user._id })
          .select('-__v -password')
          .populate('posts')
          .populate('friends');

        return userData;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // get all users
    users: async () => {
      return User.find()
        .select('-__v -password')
        .populate('posts')
        .populate('friends');
    },

    // get a single user by username
    user: async (parent, { username }) => {
      return User.findOne({ username })
        .select('-__v -password')
        .populate('posts')
        .populate('friends');
    },

    // get all posts
    posts: async () => {
      return Post.find().sort({ createdAt: -1 });
    },

    // get a single post
    post: async (parent, { _id }) => {
      return Post.findOne({ _id });
    }
  },

  Mutation: {
    // create a new user
    addUser: async (parent, args) => {
      const user = await User.create(args);
      const token = signToken(user);
      return { token, user };
    },

    // login
    login: async (parent, { email, password }) => {
      const user = await User.findOne({ email });

      if (!user) {
        throw new AuthenticationError('Incorrect credentials');
      }

      const correctPw = await user.isCorrectPassword(password);

      if (!correctPw) {
        throw new AuthenticationError('Incorrect credentials');
      }

      const token = signToken(user);
      return { token, user };
    },

    // create a new post
    addPost: async (parent, { postText }, context) => {
      if (context.user) {
        const post = await Post.create({
          postText,
          username: context.user.username
        });

        await User.findByIdAndUpdate(
          { _id: context.user._id },
          { $push: { posts: post._id } },
          { new: true }
        );

        return post;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // delete a post
    deletePost: async (parent, { postId }, context) => {
      if (context.user) {
        await Post.findByIdAndDelete(postId);

        const updatedUser = await User.findByIdAndUpdate(
          { _id: context.user._id },
          { $pull: { posts: postId } },
          { new: true }
        ).populate('posts');

        return updatedUser;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // like a post
    likePost: async (parent, { postId }, context) => {
      if (context.user) {
        const post = await Post.findById(postId);

        // check if user already liked this post
        if (post.likedBy.includes(context.user.username)) {
          throw new Error('You have already liked this post!');
        }

        const updatedPost = await Post.findByIdAndUpdate(
          postId,
          {
            $inc: { likes: 1 },
            $push: { likedBy: context.user.username }
          },
          { new: true }
        );

        return updatedPost;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // add a comment to a post
    addComment: async (parent, { postId, commentText }, context) => {
      if (context.user) {
        const updatedPost = await Post.findByIdAndUpdate(
          postId,
          {
            $push: {
              comments: {
                commentText,
                username: context.user.username
              }
            }
          },
          { new: true, runValidators: true }
        );

        return updatedPost;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // delete a comment
    deleteComment: async (parent, { postId, commentId }, context) => {
      if (context.user) {
        const updatedPost = await Post.findByIdAndUpdate(
          postId,
          { $pull: { comments: { _id: commentId } } },
          { new: true }
        );

        return updatedPost;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // add a friend
    addFriend: async (parent, { friendId }, context) => {
      if (context.user) {
        const updatedUser = await User.findByIdAndUpdate(
          { _id: context.user._id },
          { $addToSet: { friends: friendId } },
          { new: true }
        ).populate('friends');

        return updatedUser;
      }
      throw new AuthenticationError('You need to be logged in!');
    },

    // delete a friend
    deleteFriend: async (parent, { friendId }, context) => {
      if (context.user) {
        const updatedUser = await User.findByIdAndUpdate(
          { _id: context.user._id },
          { $pull: { friends: friendId } },
          { new: true }
        ).populate('friends');

        return updatedUser;
      }
      throw new AuthenticationError('You need to be logged in!');
    }
  }
};

module.exports = resolvers;




// **Let's break down the key concepts used throughout:**

// **The 3 resolver arguments:**
// Every resolver function receives these same 3 arguments:

// parent  → result from a parent resolver (rarely used at this level)
// args    → the inputs passed in from the frontend e.g. { postText }
// context → shared data available to all resolvers, we use it for the logged in user


// **context.user:**
// This is how we know who is making the request. If `context.user` exists, someone is logged in. If not, we throw an `AuthenticationError`. We'll set this up in the auth file shortly.

// **MongoDB operators — these are super important:**

// $push      → add something to an array
// $pull      → remove something from an array  
// $addToSet  → add to array ONLY if it doesn't already exist (prevents duplicates)
// $inc       → increment a number, e.g $inc: { likes: 1 } adds 1 to likes