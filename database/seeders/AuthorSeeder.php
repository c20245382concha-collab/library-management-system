<?php

namespace Database\Seeders;

use App\Models\Author;
use Illuminate\Database\Seeder;

class AuthorSeeder extends Seeder
{
    public function run(): void
    {
        $authors = [
            ['name' => 'J.K. Rowling', 'bio' => 'British author best known for creating the Harry Potter fantasy book series.'],
            ['name' => 'Robert C. Martin', 'bio' => 'American software engineer and author known for Clean Code and software architecture.'],
            ['name' => 'Paulo Coelho', 'bio' => 'Brazilian novelist known for philosophical and inspirational works, particularly The Alchemist.'],
            ['name' => 'George Orwell', 'bio' => 'English novelist and essayist known for influential works such as 1984 and Animal Farm.'],
            ['name' => 'Jane Austen', 'bio' => 'English novelist celebrated for literary works exploring love, society, and human relationships.'],
            ['name' => 'Harper Lee', 'bio' => 'American novelist best known for To Kill a Mockingbird.'],
            ['name' => 'Robert T. Kiyosaki', 'bio' => 'American author and entrepreneur known for Rich Dad Poor Dad.'],
            ['name' => 'James Clear', 'bio' => 'American author known for Atomic Habits and his work on habit formation.'],
            ['name' => 'Stephen King', 'bio' => 'American author widely recognized for horror, supernatural fiction, suspense, and fantasy novels.'],
            ['name' => 'Dan Brown', 'bio' => 'American author known for mystery and thriller novels, including The Da Vinci Code.'],
        ];

        foreach ($authors as $author) {
            Author::updateOrCreate(
                ['name' => $author['name']],
                ['bio' => $author['bio']]
            );
        }
    }
}
