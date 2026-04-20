import React from "react";
import { RouterProvider } from "react-router-dom";

import { router } from "./router";
import { AuthProvider } from "./auth/AuthContext";

export default function App(): JSX.Element {
  return (
    <AuthProvider>
      <div style={{ minHeight: "100vh" }}>
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  );
}
