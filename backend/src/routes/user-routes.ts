import { Router } from 'express';
import { registerUser, loginUser, userDetail, generateQuestions } from '../endpoint/user-ep';
import { Util } from '../utils/util';
import { Helper } from '../utils/helper';

const router = Router();

router.post('/register', Util.withErrorHandling(registerUser));
router.post('/login', Util.withErrorHandling(loginUser));
router.get('/user-details', Helper.verifyToken, Util.withErrorHandling(userDetail));
router.post('/generate-questions', Util.withErrorHandling(generateQuestions));

export default router;
