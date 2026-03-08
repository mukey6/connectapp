const { Schema, model } = require('mongoose');
const commentSchema = require('./Comment');

const postSchema = new Schema(
  {
    postText: {
      type: String,
      required: true,
      maxlength: 500
    },
    username: {
      type: String,
      required: true
    },
    likes: {
      type: Number,
      default: 0
    },
    likedBy: [
      {
        type: String
      }
    ],
    comments: [commentSchema],
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    toJSON: {
      virtuals: true
    }
  }
);
// add after the schema definition, before model()
postSchema.virtual('commentCount').get(function() {
    return this.comments.length;
  });
const Post = model('Post', postSchema);

module.exports = Post;