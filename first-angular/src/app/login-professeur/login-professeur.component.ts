import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-login-professeur',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-professeur.component.html',
  styleUrl: './login-professeur.component.css'
})
export class LoginProfesseurComponent {

  email = '';
  password = '';
  erreur = '';
  erreurForgot: string = '';
   emailOublie: string = '';
  messageForgot: string = '';
  showForgotPassword: boolean = false;


  constructor(private api: ApiService, private router: Router) {}

seConnecter() {
  this.api.login({ email: this.email, password: this.password }).subscribe({
    next: (data: any) => {
      const user = data.utilisateur;

      // ✅ Vérifier que c'est bien un professeur
      if (user.role !== 'professeur') {
        this.erreur = "Accès refusé : vous n'êtes pas un professeur";
        return;
      }

      localStorage.setItem('utilisateur', JSON.stringify(user));
      this.router.navigate(['/esp-professeur']);
    },
    error: (err: any) => {
      if (err.error?.message === "Utilisateur introuvable") {
        this.erreur = "Aucun compte trouvé avec cet email";
      } else if (err.error?.message === "Mot de passe incorrect") {
        this.erreur = "Mot de passe incorrect";
      } else {
        this.erreur = "Erreur de connexion";
      }
    }
  });
}

envoyerMotDePasse() {
  if (!this.emailOublie) {
    this.erreurForgot = "Veuillez saisir votre email";
    return;
  }
  this.api.forgotPassword(this.emailOublie).subscribe({
    next: (data: any) => { this.messageForgot = data.message; this.erreurForgot = ''; },
    error: (err: any) => { this.erreurForgot = err.error?.message || "Email introuvable"; }
  });
}
}