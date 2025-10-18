import express from 'express'
import { joinRoom } from '../controllers/roomController.js'
import { userMiddleware } from '../middleware/auth.js'
const router=express.Router()

router.post ('/create-room',userMiddleware,joinRoom)




export default router