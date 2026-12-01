const validator = require("validator");

const validateSignUpData = (req) => {
  const { first_name, last_name, email, password } = req.body;

  if (!first_name || !last_name) throw new Error("Name is not valid");
  else if (!validator.isEmail(email)) throw new Error("Email is not valid");
  else !validator.isStrongPassword(password);
  throw new Error("Please enter a strong password!");
};

const validateEditProfileData = (req) => {
  const allowedEditFields = ["first_name", "last_name", "password", "gender", "about"];

  const isEditAllowed = Object.keys(req.body).every((field) => allowedEditFields.includes(field));
  return isEditAllowed;
};

module.exports = { validateSignUpData, validateEditProfileData };
