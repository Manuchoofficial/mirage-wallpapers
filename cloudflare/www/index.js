// www.miragewallpapers.com → miragewallpapers.com (misma ruta, redirección permanente)
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'miragewallpapers.com';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
};
