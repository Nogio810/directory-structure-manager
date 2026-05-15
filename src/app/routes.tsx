import { createBrowserRouter } from "react-router";
import { InputPage } from "./pages/InputPage";
import { OutputPage } from "./pages/OutputPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: InputPage,
  },
  {
    path: "/output",
    Component: OutputPage,
  },
]);
