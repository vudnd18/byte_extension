const path = require("path");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "production",
  entry: {
    background: "./background.js",
    popup: "./main.js",
    "content-tiktok": "./content-tiktok.js",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env"],
          },
        },
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: "manifest.json", to: "manifest.json" },
        { from: "images/", to: "images/" },
        { from: "axios.min.js", to: "axios.min.js" },
        { from: "cookies.js", to: "cookies.js" },
        { from: "auth.js", to: "auth.js" },
        { from: "ui.js", to: "ui.js" },
        { from: "styles.css", to: "styles.css" },
      ],
    }),
    new HtmlWebpackPlugin({
      template: "./popup.html",
      filename: "popup.html",
      chunks: ["popup"],
    }),
  ],
};
