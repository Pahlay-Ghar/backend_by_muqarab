"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const properties_controller_1 = require("./properties.controller");
const passport_1 = __importDefault(require("passport"));
const router = (0, express_1.Router)();
const propertyController = new properties_controller_1.PropertyController();
// Public routes
router.get('/search', propertyController.search);
router.get('/:id', propertyController.getOne);
// Protected routes
router.post('/', passport_1.default.authenticate('jwt', { session: false }), propertyController.create);
exports.default = router;
