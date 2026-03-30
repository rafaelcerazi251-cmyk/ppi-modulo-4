const express = require('express');
const session = require('express-session');

const host = '0.0.0.0';
const porta = 3004;
const app = express();

let produtos = [];

app.use(express.urlencoded({extended: true}));

app.use(session({
    secret:'minhachavesecret4',
    resave:true,
    saveUninitialized: true,
    cookie:{
        secure:false,
        httpOnly:true,
        maxAge:1000*60*15
    }
}));

function estaAutenticado(req,res,next){
    if(req.session.logado){
        next();
    }else{
        res.redirect("/");
    }
}

app.get('/',(req,res)=>{
    res.write(`
<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<title>Login</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>

<body class="bg-light d-flex align-items-center" style="height: 100vh;">

<div class="container">
<div class="row justify-content-center">
<div class="col-md-4">
<div class="card shadow">
<div class="card-body">

<h3 class="text-center mb-4">Login</h3>

<form action="/login" method="POST">

<div class="mb-3">
<label>Email</label>
<input type="email" name="email" class="form-control">
</div>

<div class="mb-3">
<label>Senha</label>
<input type="password" name="senha" class="form-control">
</div>

<div class="d-grid">
<button class="btn btn-primary">Entrar</button>
</div>

</form>

</div>
</div>
</div>
</div>
</div>

</body>
</html>
    `);
    res.end();
});

app.post('/login',(req,res)=>{
    const email = req.body.email;
    const senha = req.body.senha;

    if(email=="admin@teste.com.br" && senha=="admin"){
        req.session.logado = true;
        res.redirect("/cadastro");
    }else{
        res.redirect("/");
    }
});

app.get('/cadastro',estaAutenticado,(req,res)=>{
    res.write(`
<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<title>Cadastro de Produto</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>

<body class="bg-light">

<div class="container mt-5">
<div class="row justify-content-center">
<div class="col-md-6">
<div class="card shadow">
<div class="card-body">

<h3 class="text-center mb-4">Cadastro de Produto</h3>

<form method="POST" action="/cadastrar">

<div class="mb-3">
<label>Código de Barras</label>
<input type="text" name="codigo" class="form-control">
</div>

<div class="mb-3">
<label>Descrição do Produto</label>
<input type="text" name="descricao" class="form-control">
</div>

<div class="mb-3">
<label>Preço de Custo</label>
<input type="number" step="0.01" name="custo" class="form-control">
</div>

<div class="mb-3">
<label>Preço de Venda</label>
<input type="number" step="0.01" name="venda" class="form-control">
</div>

<div class="mb-3">
<label>Data de Validade</label>
<input type="date" name="validade" class="form-control">
</div>

<div class="mb-3">
<label>Quantidade em Estoque</label>
<input type="number" name="qtd" class="form-control">
</div>

<div class="mb-3">
<label>Nome do Fabricante</label>
<input type="text" name="fabricante" class="form-control">
</div>

<div class="d-grid">
<button type="submit" class="btn btn-success">Cadastrar Produto</button>
</div>

</form>

<div class="d-grid mt-3">
<a href="/produtos" class="btn btn-primary">Ver Produtos</a>
</div>

</div>
</div>
</div>
</div>
</div>

</body>
</html>
    `);
    res.end();
});

app.post('/cadastrar',(req,res)=>{

    const produto = {
        codigo: req.body.codigo,
        descricao: req.body.descricao,
        custo: req.body.custo,
        venda: req.body.venda,
        validade: req.body.validade,
        qtd: req.body.qtd,
        fabricante: req.body.fabricante
    };

    produtos.push(produto);

    res.redirect('/produtos');
});

app.get('/produtos',estaAutenticado,(req,res)=>{

    let tabela = '';

    produtos.forEach(p=>{
        tabela += `
<tr>
<td>${p.codigo}</td>
<td>${p.descricao}</td>
<td>${p.venda}</td>
<td>${p.qtd}</td>
<td>${p.fabricante}</td>
</tr>
        `;
    });

    res.write(`
<!doctype html>
<html lang="pt-br">
<head>
<meta charset="utf-8">
<title>Lista de Produtos</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>

<body class="bg-light">

<div class="container mt-5">
<div class="card shadow">
<div class="card-body">

<h3 class="text-center mb-4">Produtos Cadastrados</h3>

<table class="table table-striped">
<tr>
<th>Código</th>
<th>Descrição</th>
<th>Venda</th>
<th>Qtd</th>
<th>Fabricante</th>
</tr>

${tabela}

</table>

<div class="d-grid">
<a href="/cadastro" class="btn btn-primary">Voltar para Cadastro</a>
</div>

</div>
</div>
</div>

</body>
</html>
    `);

    res.end();
});

app.listen(porta,host,()=>{
    console.log(`Servidor rodando em http://${host}:${porta}`);
});