import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  posts: [],
  myPosts: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 0,
    totalPosts: 0,
  },
};

const postSlice = createSlice({
  name: "posts",
  initialState,

  reducers: {
    setPosts: (state, action) => {
      state.posts = action.payload;
    },

    setMyPosts: (state, action) => {
      state.myPosts = action.payload;
    },

    addPost: (state, action) => {
      state.posts.unshift(action.payload);
      state.myPosts.unshift(action.payload);
    },

    updatePost: (state, action) => {
      const updatedPost = action.payload;

      state.posts = state.posts.map((post) =>
        post._id === updatedPost._id ? updatedPost : post,
      );

      state.myPosts = state.myPosts.map((post) =>
        post._id === updatedPost._id ? updatedPost : post,
      );
    },

    deletePost: (state, action) => {
      const postId = action.payload;

      state.posts = state.posts.filter((post) => post._id !== postId);

      state.myPosts = state.myPosts.filter((post) => post._id !== postId);
    },

    setPostLoading: (state, action) => {
      state.loading = action.payload;
    },

    setPostError: (state, action) => {
      state.error = action.payload;
    },

    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
  },
});

export const {
  setPosts,
  setMyPosts,
  addPost,
  updatePost,
  deletePost,
  setPostLoading,
  setPostError,
  setPagination,
} = postSlice.actions;

export default postSlice.reducer;
