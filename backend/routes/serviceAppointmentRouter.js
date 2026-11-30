import express from 'express'
import { clerkMiddleware, requireAuth } from '@clerk/express'

import {
  createServiceAppointment,
  confirmServicePayment,
  getServiceAppointments,
  getServiceAppointmentById,
  getServiceAppointmentsByPatient,
  updateServiceAppointment,
  cancelServiceAppointment,
  getServiceAppointmentStats
} from '../controllers/serviceAppointmentController.js';

const serviceAppointmentRouter = express.Router();

// public routes
serviceAppointmentRouter.get("/", getServiceAppointments);
serviceAppointmentRouter.get("/confirm", confirmServicePayment);
serviceAppointmentRouter.get("/stats/summary", getServiceAppointmentStats);

// authenticated routes
serviceAppointmentRouter.post("/", clerkMiddleware(), requireAuth(), createServiceAppointment);
serviceAppointmentRouter.get("/me", clerkMiddleware(), requireAuth(), getServiceAppointmentsByPatient);

// param routes
serviceAppointmentRouter.get("/:id", getServiceAppointmentById);
serviceAppointmentRouter.put("/:id", updateServiceAppointment);
serviceAppointmentRouter.post("/:id/cancel", cancelServiceAppointment);

export default serviceAppointmentRouter;