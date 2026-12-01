const mongoose = require("mongoose");

const spaceSchema = mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    spaceId: {
      type: String,
      unique: true,
      required: true,
    },
    spaceName: {
      type: String,
      required: true,
    },
    // Which server hosts live editing for this space. Everyone in a space
    // must use the same server, so this is fixed when the space is created.
    region: {
      type: String,
      enum: ["eu", "us"],
      default: "eu",
    },
    activeUsers: [
      {
        name: String,
        email: String,
      },
    ],
    spaceData: [
      {
        fileName: String,
        fileData: String,
        fileLang: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

spaceSchema.methods.publicSpaceData = function () {
  const space = this;

  return {
    spaceId: space.spaceId,
    spaceName: space.spaceName,
    region: space.region,
    spaceData: space.spaceData,
    createdAt: space.createdAt,
  };
};

const Space = mongoose.model("Space", spaceSchema);

module.exports = Space;
