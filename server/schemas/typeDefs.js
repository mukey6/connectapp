const { gql } = require('apollo-server-express');

const typeDefs = gql`

  type User {
    _id: ID
    username: String
    email: String
    posts: [Post]
    friends: [User]
    friendCount: Int
    postCount: Int
  }

  type Post {
    _id: ID
    postText: String
    username: String
    likes: Int
    likedBy: [String]
    comments: [Comment]
    createdAt: String
    commentCount: Int
  }

  type Comment {
    _id: ID
    commentText: String
    username: String
    createdAt: String
  }

  type Auth {
    token: ID!
    user: User
  }

  type Query {
    me: User
    users: [User]
    user(username: String!): User
    posts: [Post]
    post(_id: ID!): Post
  }

  type Mutation {
    addUser(username: String!, email: String!, password: String!): Auth
    login(email: String!, password: String!): Auth
    addPost(postText: String!): Post
    deletePost(postId: ID!): User
    likePost(postId: ID!): Post
    addComment(postId: ID!, commentText: String!): Post
    deleteComment(postId: ID!, commentId: ID!): Post
    addFriend(friendId: ID!): User
    deleteFriend(friendId: ID!): User
  }

`;

module.exports = typeDefs;

// **Breaking this down section by section:**

// **Types** — these mirror our models but for GraphQL:
// type User    → matches our User model
// type Post    → matches our Post model  
// type Comment → matches our Comment schema
// type Auth    → what gets returned after login/signup (token + user)


// You'll notice `friendCount: Int` and `postCount: Int` on User, and `commentCount: Int` on Post — these don't exist in our models but we'll calculate them automatically using something called **virtuals** in a minute.

// **Queries** — what the frontend can fetch:
// ```
// me            → get the logged in user's profile
// users         → get all users
// user(username)→ get one specific user by username
// posts         → get all posts
// post(_id)     → get one specific post
// ```

// **Mutations** — what the frontend can change:
// ```
// addUser    → sign up
// login      → log in
// addPost    → create a post
// deletePost → remove a post
// likePost   → like a post
// addComment → comment on a post
// deleteComment → remove a comment
// addFriend  → add someone as a friend
// deleteFriend  → remove a friend