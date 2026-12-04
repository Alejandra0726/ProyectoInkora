const menuAdministrador = document.getElementById("menuAdministrador");

if(menuAdministrador){

    menuAdministrador.innerHTML = `

        <div class="panel-logo">

            <img src="../../Assets/img/logo-inkora.png"
                 alt="INKORA">

            <p>ADMINISTRACIÓN</p>

        </div>

        <nav class="panel-menu">

            <a href="../Dashboard/Index.html">
                <i class="bi bi-grid"></i>
                Resumen
            </a>

            <a href="../Dashboard/Inventario.html">
                <i class="bi bi-boxes"></i>
                Inventario
            </a>

            <a href="../Productos/Index.html">
                <i class="bi bi-box-seam"></i>
                Productos
            </a>

            <a href="../Dashboard/Proveedores.html">
                <i class="bi bi-truck"></i>
                Proveedores
            </a>

            <a href="../Dashboard/Vendedores.html">
                <i class="bi bi-person-badge"></i>
                Vendedores
            </a>

            <a href="../Dashboard/Ventas.html">
                <i class="bi bi-bar-chart"></i>
                Ventas
            </a>

            <a href="../Dashboard/Usuarios.html">
                <i class="bi bi-people"></i>
                Usuarios
            </a>

            <a href="../Dashboard/Solicitudes.html">
                <i class="bi bi-arrow-repeat"></i>
                Solicitudes
            </a>

            <a href="../Dashboard/CrearUsuario.html">
                <i class="bi bi-person-plus"></i>
                Crear cuenta
            </a>

            <a href="../Dashboard/Perfil.html">
                <i class="bi bi-person-circle"></i>
                Mi perfil
            </a>

        </nav>

        <div class="panel-sidebar-footer">

            <p>CREA · IMPRIME · INSPIRA</p>

            <p>© 2026 INKORA</p>

        </div>
    `;

    menuAdministrador.querySelectorAll("a").forEach(enlace => {

        if(enlace.href === window.location.href){

            enlace.classList.add("active");

        }
    });
}