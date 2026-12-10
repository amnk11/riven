import express from "express";
import uploads from "../src/uploads.js";

export function createUploadTestServer() {
  return express().use("/uploads", uploads).listen(0, "127.0.0.1");
}
