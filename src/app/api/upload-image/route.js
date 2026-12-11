export async function POST(request) {
  try {
    // Get image from frontend
    const formData = await request.formData();
    const image = formData.get("image");

    // Check image
    if (!image || typeof image === "string") {
      return Response.json(
        { success: false, message: "Please select an image." },
        { status: 400 },
      );
    }

    // Allow only image formats
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(image.type)) {
      return Response.json(
        {
          success: false,
          message: "Only JPG, PNG and WEBP images are allowed.",
        },
        { status: 400 },
      );
    }

    // Maximum file size: 5MB
    if (image.size > 5 * 1024 * 1024) {
      return Response.json(
        {
          success: false,
          message: "Image size must be less than 5MB.",
        },
        { status: 400 },
      );
    }

    // Get API key from environment
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          message: "ImgBB API key is missing.",
        },
        { status: 500 },
      );
    }

    // Prepare ImgBB request
    const uploadData = new FormData();
    uploadData.append("image", image);

    // Upload image to ImgBB
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      },
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      return Response.json(
        {
          success: false,
          message: result.error?.message || "Image upload failed.",
        },
        { status: 400 },
      );
    }

    // Return uploaded image URL
    return Response.json({
      success: true,
      imageUrl: result.data.url,
    });
  } catch (error) {
    console.error("ImgBB Upload Error:", error);

    return Response.json(
      {
        success: false,
        message: "Something went wrong during image upload.",
      },
      { status: 500 },
    );
  }
}
