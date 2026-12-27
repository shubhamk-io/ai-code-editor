
import {tool} from "@langchain/core/tools"

// Creating this function Tools: jo bhi hamara AI hoga, wo is tools function ko access karke tools ko access kar payega. Iske andar hum project ki ID, user ki ID de rahe hain. 
export const FileTools =  ({projectId, userId}) => {

//--------------- Get File tool--------------
const getFileTool = tool