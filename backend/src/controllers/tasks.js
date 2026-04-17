const prisma = require('../utils/prisma');

const getTasks = async (req, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user.id, roomId: req.query.roomId || null },
      orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
    });
    res.json(tasks);
  } catch (err) { next(err); }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, roomId } = req.body;
    const task = await prisma.task.create({
      data: { title, description, priority: priority || 'medium', dueDate: dueDate ? new Date(dueDate) : null, roomId: roomId || null, userId: req.user.id },
    });
    res.status(201).json(task);
  } catch (err) { next(err); }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await prisma.task.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    const updated = await prisma.task.update({ where: { id: req.params.id }, data: req.body });
    res.json(updated);
  } catch (err) { next(err); }
};

const deleteTask = async (req, res, next) => {
  try {
    await prisma.task.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
