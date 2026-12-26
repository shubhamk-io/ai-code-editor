
import dotenv from "dotenv"
import axios from "axios";

dotenv.config()

const file_url = process.env.FILE_SERVICES_URL

export const createFolder = async () => {
    try {
        const {data} = await axios.post(`${file_url}`)
    } catch (error) {
        
    }
}
