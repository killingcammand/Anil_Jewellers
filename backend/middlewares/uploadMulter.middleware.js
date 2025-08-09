import multer from "multer";

const storage = multer.memoryStorage(); // store in memory to upload to Cloudinary
const upload = multer({ storage });

export default upload;
