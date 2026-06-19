import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import jobReducer from "../features/jobSlice";
import companyReducer from "../features/companySlice";
import applicationReducer from "../features/applicationSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer,
    companies: companyReducer,
    applications: applicationReducer,
  },
});

export default store;
