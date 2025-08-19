import { createResponse, docClient, PutCommand } from "/opt/nodejs/utils.mjs";

const tableName = process.env.tableName || "myNotesAppTable";

export const createNewNote = async (event) => {
  const { body } = event;
  const { noteId, name, description, completed } = JSON.parse(body || "{}");

  if (!noteId || !name || !description || completed === undefined) {
    return createResponse(409, {
      error:
        "Missing required attributes for the item: noteId, name, description, or completed.",
    });
  }

  const command = new PutCommand({
    TableName: tableName,
    Item: {
      noteId,
      name,
      description,
      completed,
    },
    ConditionExpression: "attribute_not_exists(noteId)",
  });

  try {
    const response = await docClient.send(command);
    return createResponse(201, {
      message: "Note Added Successfully!",
      response,
    });
  } catch (err) {
    if (err.message === "The conditional request failed")
      return createResponse(409, { error: "Item already exists!" });
    else
      return createResponse(500, {
        error: "Internal Server Error!",
        message: err.message,
      });
  }
};
