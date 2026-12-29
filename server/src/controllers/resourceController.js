// Each controller does three things: validate the input, call the model, send
// the response. In Express 5 an error thrown inside an async handler goes to
// the error middleware automatically, so no try/catch is needed here.
import * as resourceModel from '../models/resourceModel.js';
import { ApiError } from '../utils/ApiError.js';
import { scheduleReview } from '../utils/reviewSchedule.js';
import {
  validateFilters,
  validateId,
  validateNewResource,
  validateReview,
  validateStatus,
  validateTakeaway,
} from '../validators/resourceValidator.js';

export async function listResources(req, res) {
  const filters = validateFilters(req.query);
  res.json(await resourceModel.findAll(filters));
}

export async function getResourceStats(req, res) {
  res.json(await resourceModel.getStats());
}

export async function getResource(req, res) {
  const id = validateId(req.params.id);
  const resource = await resourceModel.findById(id);
  if (!resource) throw new ApiError(404, 'Resource not found.');
  res.json(resource);
}

export async function createResource(req, res) {
  const input = validateNewResource(req.body);
  const resource = await resourceModel.create(input);
  res.status(201).json(resource);
}

export async function updateResourceStatus(req, res) {
  const id = validateId(req.params.id);
  const status = validateStatus(req.body);
  const resource = status === 'completed'
    ? await resourceModel.markCompleted(id)
    : await resourceModel.markPending(id);
  if (!resource) throw new ApiError(404, 'Resource not found.');
  res.json(resource);
}

export async function updateResourceTakeaway(req, res) {
  const id = validateId(req.params.id);
  const takeaway = validateTakeaway(req.body);
  const resource = await resourceModel.updateTakeaway(id, takeaway);
  if (!resource) throw new ApiError(404, 'Resource not found.');
  res.json(resource);
}

export async function listDueReviews(req, res) {
  res.json(await resourceModel.findDueReviews());
}

export async function reviewResource(req, res) {
  const id = validateId(req.params.id);
  const remembered = validateReview(req.body);

  const resource = await resourceModel.findById(id);
  if (!resource) throw new ApiError(404, 'Resource not found.');

  const reviewed = await resourceModel.saveReview(id, scheduleReview(resource.reviewStage, remembered));
  if (!reviewed) throw new ApiError(409, 'This resource is not due for review.');
  res.json(reviewed);
}
