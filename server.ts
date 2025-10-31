import express, {Request, Response} from "express";

// Definir interface para el usuario
interface Usuario {
  id: number;
  nombreCompleto: string;
  email: string;
  password: string;
  cvu: string;
}

const PORT = 3000;
const hostname = "localhost";
const app = express();

// Middleware para que Express entienda JSON en el body
app.use(express.json());

// Base de datos en memoria para usuarios ---------------------------------------------------------
let usuarios: Usuario[] = [
  { 
    id: 1, 
    nombreCompleto: "Juan Pérez", 
    email: "juan@example.com", 
    password: "password123",
    cvu: "0000003100000000000001"
  },
  { 
    id: 2, 
    nombreCompleto: "Carlos López", 
    email: "carlos@example.com", 
    password: "mipass456",
    cvu: "0000003100000000000002"
  },
];

let nextId: number = 3;

// ENDPOINTS --------------------------------------------------------------------------------------

// Ruta raíz

app.get("/", (req: Request, res: Response) => {
  res.send("API de Adopción de Mascotas funcionando!");
});


// LOGIN (el email debe estar en lowercase en la BD)

app.post("/login", (req: Request, res: Response) => {
    const {email, password} = req.body;
    const usuario = usuarios.find(user => 
        user.email === email.toLowerCase() && 
        user.password === password
    );

    if (!usuario) {
        return res.status(401).send("Email o password incorrectos");
    }
    const { password: _, ...usuarioRespuesta } = usuario;  // se descarta el password obtenido
    res.json({
        mensaje: "Login exitoso",
        usuario: usuarioRespuesta
    });

});

// CRUD:

// Crear usuario (sign in), (el email debe estar en lowercase en la BD)

app.post("/registro", (req: Request, res: Response) => {
    // console.log("Body recibido:", req.body);
    // console.log("Tipo de body:", typeof req.body);
    // res.status(200).json({ 
    //     message: "Datos recibidos",
    //     body: req.body 
    // });
    const {nombreCompleto, email, password, cvu} = req.body;

    // Validaciones:
    const emailExiste = usuarios.find(user => user.email === email.toLowerCase());    
    if (emailExiste) {
        return res.status(400).send("El email ya está registrado");
    }

    const cvuExiste = usuarios.find(user => user.cvu === cvu);
    if (cvuExiste) {
        return res.status(400).send("El CVU ya está registrado");
    }

    const nuevoUsuario: Usuario = {
        id: nextId++,
        nombreCompleto: nombreCompleto,
        email: email,
        password: password,
        cvu: cvu
    };

    usuarios.push(nuevoUsuario);
    const { password: _, ...usuarioRespuesta } = nuevoUsuario;
    res.status(201).json(usuarioRespuesta);
});




// Obtener todos los usuarios sin contraseñas

app.get("/usuarios", (req: Request, res: Response) => {
  const usuariosSinPassword = usuarios.map(usuario => {
    const { password, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword;
  });
  res.json(usuariosSinPassword);
});


// Obtener un usuario por ID

app.get("/usuarios/:id", (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const usuario = usuarios.find((user) => user.id == id);
    if (!usuario) {
        return res.status(404).send("Usuario no encontrado para el ID proporcionado");
    }

    const {password, ...usuarioSinPassword} = usuario;
    res.json(usuarioSinPassword);
});


// Obtener usuario por email (debe estar en lowercase en la BD)

app.get("/usuarios/email/:email", (req: Request, res: Response) => {
    const email = req.params.email.toLowerCase();
    const usuario = usuarios.find((user) => user.email == email);
    if (!usuario) {
        return res.status(404).send("Usuario no encontrado para el email proporcionado");
    }
    const {password, ...usuarioSinPassword} = usuario;
    res.json(usuarioSinPassword);
});


// Actualizar un usuario por ID (en esta versión, no se espera un cambio en el email)

app.put("/usuarios/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { nombreCompleto, password, cvu } = req.body;  
  const index = usuarios.findIndex((user) => user.id === id);

  if (index === -1) {
    return res.status(404).send("Usuario no encontrado");
  }

  usuarios[index] = { 
    ...usuarios[index], 
    ...req.body 
  };

  const { password: _, ...usuarioActualizado } = usuarios[index];
  res.json(usuarioActualizado);
});


// Eliminar un usuario por ID
app.delete("/usuarios/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const index = usuarios.findIndex((user) => user.id === id);

  if (index === -1) {
    return res.status(404).send("Usuario no encontrado");
  }

  const eliminado = usuarios.splice(index, 1);
  const { password, ...usuarioEliminado } = eliminado[0];
  res.json(usuarioEliminado);
});


// Iniciar el servidor ----------------------------------------------------------------------------
app.listen(PORT, hostname, () => {
    console.log(`Servidor de adopción de mascotas ejecutándose en http://${hostname}:${PORT}/`);
});
