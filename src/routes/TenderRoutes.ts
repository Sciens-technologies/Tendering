import { Router } from 'express';
import { TenderController } from '../controllers/TenderController';
import {
  createTenderValidation,
  updateTenderValidation,
  getTendersValidation,
  getTenderByIdValidation,
  deleteTenderValidation,
} from '../validations/tenderValidation';
import { validate } from '../middleware/validationHandler';

export class TenderRoutes {
  private router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post(
      '/',
      validate(createTenderValidation),
      TenderController.create
    );

    this.router.get(
      '/',
      validate(getTendersValidation),
      TenderController.getAll
    );

    this.router.get(
      '/:id',
      validate(getTenderByIdValidation),
      TenderController.getById
    );

    this.router.put(
      '/:id',
      validate(updateTenderValidation),
      TenderController.update
    );

    this.router.delete(
      '/:id',
      validate(deleteTenderValidation),
      TenderController.delete
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}

