const files = ['photo1.jpg', 'photo2.jpg', 'photo3.jpg', 'photo4.jpg'];
function loadImage(file, isSuccess) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (isSuccess) {
        resolve(`${file} загружен`);
      } else reject('Ошибка загрузки фотографии');
    }, 2000);
    // console.log(resolve);
  });
}

// async function preloadImages(files) {
//   const imagePromises = files.map((file, index) => {
//     return index === 1 ? loadImage(file, false) : loadImage(file, true);
//   });
//   const result = await Promise.allSettled(imagePromises);
//   console.log(result);
//   const successfulUploads = result
//     .filter((el) => {
//       return el.status === 'fulfilled';
//     })
//     .map((el) => {
//       return el.value;
//     });
//   console.log(successfulUploads);
//   const resStat = result.reduce(
//     (acc, el) => {
//       if (el.status === 'fulfilled') {
//         acc.success++;
//       } else {
//         acc.failed++;
//       }
//       return acc;
//     },
//     { success: 0, failed: 0 },
//   );
//   console.log(resStat);
// }

// preloadImages(files);
function preLoadImage(file) {
  const loadFilePromise = new Promise((resolve, reject) => {
    const newImg = new Image();
    newImg.addEventListener('load', function () {
      resolve();
    });
    newImg.addEventListener('error', function () {
      reject('Error');
    });
    newImg.src = `./images/friends/${file}`;
  });

  return loadFilePromise;
}
