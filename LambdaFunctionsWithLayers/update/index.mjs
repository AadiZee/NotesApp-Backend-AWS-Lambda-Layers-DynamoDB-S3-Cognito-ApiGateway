import {
  docClient,
  UpdateCommand,
  createResponse,
} from "/opt/nodejs/utils.mjs";

const tableName = process.env.tableName || "myNotesAppTable";

export const updateNote = async (event) => {
  const { pathParameters, body } = event;

  const noteId = pathParameters?.id;

  if (!noteId) return createResponse(400, { error: "Missing noteId" });

  const { name, description, completed } = JSON.parse(body || "{}");

  if (!name && !description && completed === undefined)
    return createResponse(400, { error: "Nothing to update!" });

  let updateExpression = `SET  ${name ? "#name = :name, " : ""}${
    description ? "description = :description, " : ""
  }${completed ? "completed = :completed, " : ""}`.slice(0, -2);

  try {
    const command = new UpdateCommand({
      TableName: tableName,
      Key: {
        noteId,
      },
      UpdateExpression: updateExpression,
      ...(name && {
        ExpressionAttributeNames: {
          "#name": "name",
        },
      }),
      ExpressionAttributeValues: {
        ...(name && { ":name": name }),
        ...(description && { ":description": description }),
        ...(completed && { ":completed": completed }),
      },
      ReturnValues: "ALL_NEW",
      ConditionExpression: "attribute_exists(noteId)",
    });

    const response = await docClient.send(command);

    return response;
  } catch (err) {
    if (err.message === "The conditional request failed")
      return createResponse(404, { error: "Item does not exists!" });
    return createResponse(500, {
      error: "Internal Server Error!",
      message: err.message,
    });
  }
};
