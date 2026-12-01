import { Schema, model, models, deleteModel } from "mongoose";

const UserSchema = new Schema({
  email: {
    type: String,
    unique: [true, "Email already exists"],
    required: [true, "Email is required"],
  },
  username: {
    type: String,
    required: [true, "Username is required"],
    unique: true,
  },
  image: {
    type: String,
  },
  // { colorKey: label } — user's own names for note colors, e.g. { red: "Urgent" }
  colorLabels: {
    type: Object,
    default: {},
  },
  // Color keys in the user's preferred order; missing keys are appended on read.
  colorOrder: {
    type: [String],
    default: undefined,
  },
});

// Dev hot reload keeps the old compiled model, which silently drops new fields on save.
if (models.User && !models.User.schema.path("colorOrder")) deleteModel("User");

const User = models.User || model("User", UserSchema);

export default User;
