<?php

namespace App\Http\Requests;

class StokBasiRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'jumlah_basi' => ['required_without:hapus_semua', 'nullable', 'integer', 'min:1'],
            'hapus_semua' => ['nullable', 'boolean'],
        ];
    }
}
