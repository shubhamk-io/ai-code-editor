
import { tool } from "@langchain/core/tools"
import { getTree } from "../utils/fetchFileApi"
import { Children, useId } from "react"
import z from "zod/v3"


// ek function jo tree mai se kuch data he de na ke pura data
const compactTree = (items = []) => {
    return items.map((item) => ({
        _id: item._id,
        parentId: item.parentId,
        name: item.name,
        type: item.type,
        language: item.language,
        extension: item.extension,

        children: compactTree(
            item.children || []
        )
    }))
}


// Creating this function Tools: jo bhi hamara AI hoga, wo is tools function ko access karke tools ko access kar payega. Iske andar hum project ki ID, user ki ID de rahe hain. 
export const fileTools = ({ projectId, userId }) => {

    //--------------- Get File tool--------------
    const getTreeTool = tool(async () => {
        console.log("AI tool - Get_tree")
        const result = await getTree({ projectId, useId })
        const tree = compactTree(result);

        return JSON.stringify({ // convert json because ai acche se read or smjh pye 
            success: true,
            tree
        })
    },
{
// -----------------Tool ka Name decide or work decide in description ok: --------------
    name:"get_tree",
    description:`
Get the complete project file and folder tree.

IMPORTANT:

1. Use this when the project structure is unknown.
2. Don not repeatedly call get_tree.
3. type="folder" means folder.
4. type="file" means file.
5. Folder IDs are used as parentId.
6. NEVER call get_file with a folder ID.
7. Do no use terminal commands to inspect the project.
8. Use the exact IDs return by this tool. 

The tree contains :
_id
parentId
name
type
language
extension 
children
    `,
    // es is object mein kuch nahi diya kyunki humne upar file tools mein parameters de diye hain, to ye direct us use kar sakta hai. agar parameters nahi diye hote, to humein parameters dene padte Zod object ke liye. 
    schema:z.object({}) 
}
)
}