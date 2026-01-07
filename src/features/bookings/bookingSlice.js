import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../firebase";

// ============================================
// FETCH all bookings
// ============================================
export const fetchBookings = createAsyncThunk(
  "bookings/fetchBookings",
  async (_, { rejectWithValue }) => {
    try {
      const bookingsRef = collection(db, "bookings");
      const q = query(bookingsRef, orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);

      const bookings = [];
      querySnapshot.forEach((doc) => {
        bookings.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      return bookings;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================
// CREATE new booking
// ============================================
export const createBooking = createAsyncThunk(
  "bookings/createBooking",
  async (bookingData, { rejectWithValue }) => {
    try {
      const {
        user_name,
        user_email,
        user_phone,
        title,
        description,
        date,
        time,
      } = bookingData;

      // Step 1: Check if user exists by email
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", user_email));
      const userSnapshot = await getDocs(q);

      let userId;
      let userData;

      if (!userSnapshot.empty) {
        // User exists - get the first one
        const userDoc = userSnapshot.docs[0];
        userId = userDoc.id;
        userData = userDoc.data();
      } else {
        // Create new user
        const newUserRef = await addDoc(collection(db, "users"), {
          name: user_name,
          email: user_email,
          phone_number: user_phone,
          createdAt: serverTimestamp(),
        });
        userId = newUserRef.id;
        userData = {
          name: user_name,
          email: user_email,
          phone_number: user_phone,
        };
      }

      // Step 2: Create booking with user info (denormalized for faster reads)
      const newBooking = await addDoc(collection(db, "bookings"), {
        title,
        description: description || "",
        date,
        time,
        status: "Pending",
        userId,
        user_name: userData.name,
        user_email: userData.email,
        user_phone: userData.phone_number,
        createdAt: serverTimestamp(),
      });

      // Return the booking with generated ID
      return {
        id: newBooking.id,
        title,
        description,
        date,
        time,
        status: "Pending",
        userId,
        user_name: userData.name,
        user_email: userData.email,
        user_phone: userData.phone_number,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================
// UPDATE booking
// ============================================
export const updateBooking = createAsyncThunk(
  "bookings/updateBooking",
  async ({ id, bookingData }, { rejectWithValue }) => {
    try {
      const bookingRef = doc(db, "bookings", id);

      await updateDoc(bookingRef, {
        title: bookingData.title,
        description: bookingData.description,
        date: bookingData.date,
        time: bookingData.time,
        status: bookingData.status,
      });

      return { id, ...bookingData };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================
// DELETE booking
// ============================================
export const deleteBooking = createAsyncThunk(
  "bookings/deleteBooking",
  async (id, { rejectWithValue }) => {
    try {
      await deleteDoc(doc(db, "bookings", id));
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  bookings: [],
  loading: false,
  error: null,
  successMessage: null,
};

// Create the slice
const bookingSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch bookings
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Create booking
    builder
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings.unshift(action.payload); // Add to beginning
        state.successMessage = "Booking created successfully!";
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update booking
    builder
      .addCase(updateBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBooking.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.bookings.findIndex(
          (b) => b.id === action.payload.id
        );
        if (index !== -1) {
          state.bookings[index] = {
            ...state.bookings[index],
            ...action.payload,
          };
        }
        state.successMessage = "Booking updated successfully!";
      })
      .addCase(updateBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Delete booking
    builder
      .addCase(deleteBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = state.bookings.filter((b) => b.id !== action.payload);
        state.successMessage = "Booking deleted successfully!";
      })
      .addCase(deleteBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessages } = bookingSlice.actions;
export default bookingSlice.reducer;
