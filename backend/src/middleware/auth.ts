import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import db from '../utils/database';
import { User } from '../types';

interface AuthenticatedRequest extends Request {
  user?: User;
}

interface JwtPayload {
  userId: string;
}

const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    const user = await db('users').where({ id: decoded.userId }).first();
    
    if (!user) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    if (user.status !== 'active') {
      res.status(401).json({ error: 'Account is not active' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
};

const requireVerification = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role === 'freelancer' && req.user.status !== 'active') {
    res.status(403).json({ error: 'Account verification required' });
    return;
  }
  next();
};

export type { AuthenticatedRequest };
export { authenticateToken, requireRole, requireVerification };
