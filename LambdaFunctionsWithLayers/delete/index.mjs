import {
  docClient,
  DeleteCommand,
  createResponse,
} from "/opt/nodejs/utils.mjs";

const tableName = process.env.tableName || "myNotesAppTable";

export const deleteNote = async (event) => {
  const { pathParameters } = event;
  const noteId = pathParameters?.id;
  if (!noteId) return createResponse(400, { error: "Missing noteId" });

  try {
    const command = new DeleteCommand({
      TableName: tableName,
      Key: {
        noteId,
      },
      ReturnValues: "ALL_OLD",
      ConditionExpression: "attribute_exists(noteId)",
    });

    const response = await docClient.send(command);
    return createResponse(200, {
      message: "Item Deleted Successfully!",
      response,
    });
  } catch (err) {
    if (err.message === "The conditional request failed")
      return createResponse(404, { error: "Item does not exists!" });
    return createResponse(500, {
      error: "Internal Server Error!",
      message: err.message,
    });
  }
};
