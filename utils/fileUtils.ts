export const getErrorMessage = (error: unknown): string => {
  let message: string;

  if (error instanceof Error) {
    message = error.message;
  } else if (error && typeof error === 'object' && 'message' in error) {
    // This handles errors from libraries like Supabase that aren't instances of Error
    message = String((error as { message: unknown }).message);
  } else if (typeof error === "string") {
    message = error;
  } else {
    message = "An unknown error occurred. Check the console for details.";
  }

  return message;
};

export const processFileForPrompt = async (file: File): Promise<string | null> => {
  const textMimeTypes = [
    'text/plain', 
    'text/markdown', 
    'text/html', 
    'text/css', 
    'text/javascript', 
    'application/javascript', 
    'application/x-javascript'
  ];

  const commonTextExtensions = ['.js', '.ts', '.py', '.rb', '.java', '.c', '.cpp', '.cs', '.go', '.php', '.rs', '.swift', '.kt', '.json', '.xml', '.yml', '.yaml'];

  try {
    if (file.type.startsWith('image/')) {
       return `\n[User has attached an image named "${file.name}". I will proceed based on the text prompt, acknowledging the image's presence.]`;
    } 
    
    if (textMimeTypes.includes(file.type) || commonTextExtensions.some(ext => file.name.endsWith(ext))) {
      const textContent = await file.text();
      // Inform the model about the file context
      return `\nThe user has uploaded a file named "${file.name}". Its content is:\n\n---\n${textContent}\n---`;
    }

    // For other file types, we can't process the content, but we can inform the model about the upload.
    console.warn(`Unsupported file type for content processing: ${file.type}. Sending filename as text.`);
    return `\n[User has attached a file named "${file.name}" of type "${file.type}". I cannot view its content, but I am aware of its presence.]`;
  } catch (error) {
    console.error(`Error processing file ${file.name}:`, error);
    // Return a text part indicating the error
    return `\n[Error processing file "${file.name}". It may be corrupted or unreadable.]`;
  }
};