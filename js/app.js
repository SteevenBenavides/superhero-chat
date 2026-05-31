
// Referencias de jQuery

var titulo = $('#titulo');
var nuevoBtn = $('#nuevo-btn');
var salirBtn = $('#salir-btn');
var cancelarBtn = $('#cancel-btn');
var postBtn = $('#post-btn');
var avatarSel = $('#seleccion');
var timeline = $('#timeline');

var modal = $('#modal');
var modalAvatar = $('#modal-avatar');
var avatarBtns = $('.seleccion-avatar');
var txtMensaje = $('#txtMensaje');

// El usuario, contiene el ID del héroe seleccionado
var usuario;




// ===== Codigo de la aplicación

function crearMensajeHTML(mensaje, personaje) {

    var content = `
    <li class="animated fadeIn fast">
        <div class="avatar">
            <img src="img/avatars/${personaje}.jpg">
        </div>
        <div class="bubble-container">
            <div class="bubble">
                <h3>@${personaje}</h3>
                <br/>
                ${mensaje}
            </div>
            
            <div class="arrow"></div>
        </div>
    </li>
    `;

    timeline.prepend(content);
    cancelarBtn.click();

}



// Globals
function logIn(ingreso) {

    if (ingreso) {
        nuevoBtn.removeClass('oculto');
        salirBtn.removeClass('oculto');
        timeline.removeClass('oculto');
        avatarSel.addClass('oculto');
        modalAvatar.attr('src', 'img/avatars/' + usuario + '.jpg');
    } else {
        nuevoBtn.addClass('oculto');
        salirBtn.addClass('oculto');
        timeline.addClass('oculto');
        avatarSel.removeClass('oculto');

        titulo.text('Seleccione Personaje');

    }

}


// Seleccion de personaje
avatarBtns.on('click', function () {

    usuario = $(this).data('user');

    titulo.text('@' + usuario);

    logIn(true);

});

// Boton de salir
salirBtn.on('click', function () {

    logIn(false);

});

// Boton de nuevo mensaje
nuevoBtn.on('click', function () {

    modal.removeClass('oculto');
    modal.animate({
        marginTop: '-=1000px',
        opacity: 1
    }, 200);

});

// Boton de cancelar mensaje
cancelarBtn.on('click', function () {
    modal.animate({
        marginTop: '+=1000px',
        opacity: 0
    }, 200, function () {
        modal.addClass('oculto');
        txtMensaje.val('');
    });
});

// Boton de enviar mensaje
postBtn.on('click', function () {

    var mensaje = txtMensaje.val();
    if (mensaje.length === 0) {
        cancelarBtn.click();
        return;
    }

    crearMensajeHTML(mensaje, usuario);

});

// ===== Registro del Service Worker =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[SW] Registrado:', reg.scope))
      .catch(err => console.error('[SW] Error:', err));
  });
}

// ===== GPS / Geolocalización =====
var fabMarker = $('.fab-marker');

fabMarker.on('click', function () {
  if (!navigator.geolocation) {
    crearMensajeHTML('❌ Geolocalización no soportada', usuario);
    return;
  }
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      var lat = pos.coords.latitude.toFixed(5);
      var lon = pos.coords.longitude.toFixed(5);
      var url = 'https://maps.google.com/?q=' + lat + ',' + lon;
      crearMensajeHTML('📍 Ubicación: ' + lat + ', ' + lon + ' — ' + url, usuario);
      cancelarBtn.click();
    },
    function (err) {
      var msgs = { 1: 'Permiso denegado.', 2: 'No disponible.', 3: 'Tiempo agotado.' };
      crearMensajeHTML('❌ GPS: ' + (msgs[err.code] || 'Error'), usuario);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

// ===== Cámara =====
var fabPhoto = $('.fab-photo');
var cameraStream = null;

fabPhoto.on('click', function () {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    crearMensajeHTML('❌ Cámara no soportada', usuario);
    return;
  }

  // Crear interfaz de cámara si no existe
  if ($('#camera-container').length === 0) {
    $('body').append(`
      <div id="camera-container" style="
        position:fixed; bottom:0; left:0; right:0;
        background:#000; z-index:9999; padding:10px; text-align:center;">
        <video id="camera-video" autoplay playsinline
          style="width:100%; max-height:260px; object-fit:cover;"></video>
        <br>
        <button id="btn-snap" style="
          background:#3498db; color:#fff; border:none;
          padding:10px 24px; border-radius:8px; font-size:16px; margin:8px;">
          📸 Capturar
        </button>
        <button id="btn-close-cam" style="
          background:#e74c3c; color:#fff; border:none;
          padding:10px 16px; border-radius:8px; font-size:16px; margin:8px;">
          ✕ Cerrar
        </button>
        <canvas id="camera-canvas" style="display:none;"></canvas>
      </div>
    `);

    $('#btn-snap').on('click', function () {
      var video = document.getElementById('camera-video');
      var canvas = document.getElementById('camera-canvas');
      canvas.width  = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      var dataUrl = canvas.toDataURL('image/jpeg', 0.85);

      // Insertar foto como mensaje
      var content = `
        <li class="animated fadeIn fast">
          <div class="avatar">
            <img src="img/avatars/${usuario}.jpg">
          </div>
          <div class="bubble-container">
            <div class="bubble">
              <h3>@${usuario}</h3><br/>
              <img src="${dataUrl}" style="max-width:100%; border-radius:8px;">
            </div>
            <div class="arrow"></div>
          </div>
        </li>`;
      timeline.prepend(content);
      cerrarCamara();
      cancelarBtn.click();
    });

    $('#btn-close-cam').on('click', cerrarCamara);
  }

  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
    .then(function (stream) {
      cameraStream = stream;
      document.getElementById('camera-video').srcObject = stream;
      $('#camera-container').show();
    })
    .catch(function (err) {
      crearMensajeHTML('❌ Cámara: ' + err.message, usuario);
    });
});

function cerrarCamara() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(function (t) { t.stop(); });
    cameraStream = null;
  }
  $('#camera-container').hide();
}