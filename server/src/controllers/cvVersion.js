import * as versionService from '../services/cvVersion.js';

export async function list(req, res) {
  res.json({ versions: await versionService.listVersions(req.userId) });
}

export async function create(req, res) {
  const version = await versionService.createVersion(
    req.userId,
    req.valid.body,
  );
  res.status(201).json({ version });
}

export async function get(req, res) {
  const version = await versionService.getVersion(
    req.userId,
    req.valid.params.id,
  );
  res.json({ version });
}

export async function update(req, res) {
  const version = await versionService.updateVersion(
    req.userId,
    req.valid.params.id,
    req.valid.body,
  );
  res.json({ version });
}

export async function remove(req, res) {
  await versionService.deleteVersion(req.userId, req.valid.params.id);
  res.status(204).end();
}

export async function analyze(req, res) {
  const version = await versionService.analyzeVersion(
    req.userId,
    req.valid.params.id,
  );
  res.json({ version });
}
