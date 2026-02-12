import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const UserShippingDetails = sequelize.define("user_shipping_details", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
  },

  user_id: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  address1: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  address2: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },

  city: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  province: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  post_code: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  country_code: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },

  country: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },

  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },

}, {
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  freezeTableName: true,
});

export default UserShippingDetails;
