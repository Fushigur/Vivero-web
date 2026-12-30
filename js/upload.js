export async function uploadImage(selectedFile) {
  const formData = new FormData();
  formData.append("image", selectedFile);

  const imbbResponse = await fetch(
    "https://api.imgbb.com/1/upload?key=a54443db809f2172b0f1ab270b94eeff",
    {
      method: "POST",
      body: formData,
    },
  );

  const imgbbData = await imbbResponse.json();
  if (!imgbbData.success) {
    throw new Error(
      "ImgBB falló: " +
        (imgbbData.error ? imgbbData.error.message : "Desconocido"),
    );
  }
  return imgbbData.data.url;
}
